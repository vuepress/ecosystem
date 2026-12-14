import { describe, expect, it, vi } from 'vitest'
import type { Ref } from 'vue'
import { effectScope, nextTick, ref } from 'vue'

import { setupWatermark } from '../../src/client/composables/setupWatermark.js'

const state = vi.hoisted(() => {
  interface Deferred {
    promise: Promise<void>
    resolve: () => void
  }

  const createDeferred = (): Deferred => {
    let resolveDeferred!: () => void
    const promise = new Promise<void>((resolve) => {
      resolveDeferred = resolve
    })

    return { promise, resolve: resolveDeferred }
  }

  // The layer is inserted only when `changeOptions` resolves, which in the real
  // library happens after the configured watermark image has been loaded.
  const layer = { visible: false }
  const pending: { current: Deferred | null } = { current: null }

  return {
    createDeferred,
    layer,
    pending,
    changeOptions: vi.fn<() => Promise<void>>(async () => {
      await pending.current!.promise
      layer.visible = true
    }),
    destroy: vi.fn<() => void>(() => {
      layer.visible = false
    }),
    locale: undefined as Ref<{ title: string }> | undefined,
  }
})

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('watermark-js-plus', () => ({
  Watermark: class {
    changeOptions = state.changeOptions
    destroy = state.destroy
  },
}))

// The site locale data is provided by the VuePress client app. The composable
// only reads it, so the test provides a controllable reactive value instead of
// mounting a whole client.
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('vuepress/client', () => ({
  useSiteLocale: (): Ref<{ title: string }> | undefined => state.locale,
  withBase: (url: string): string => url,
}))

interface RaceHarness {
  enabled: Ref<boolean>
  stop: () => void
}

/**
 * Start the watermark composable with a pending `changeOptions` call
 *
 * @returns The reactive `enabled` flag and the stop handler of the scope
 */
const startWatermark = (): RaceHarness => {
  ;(globalThis as Record<string, unknown>).__VUEPRESS_SSR__ = false
  state.locale = ref({ title: 'Test Site' })
  state.pending.current = state.createDeferred()
  state.layer.visible = false
  state.changeOptions.mockClear()
  state.destroy.mockClear()

  const enabled = ref(true)
  const scope = effectScope()

  scope.run(() => {
    setupWatermark(ref({}), enabled)
  })

  return {
    enabled,
    stop: (): void => {
      scope.stop()
      delete (globalThis as Record<string, unknown>).__VUEPRESS_SSR__
    },
  }
}

// Wait for the watcher callback and the pending promise callbacks to run
const flush = async (): Promise<void> => {
  await nextTick()
  await nextTick()
}

describe('watermark async race', () => {
  it('should not leave the layer behind when the watermark is disabled while it is being created', async () => {
    const harness = startWatermark()

    try {
      // the initial layer is still waiting for the watermark image
      expect(state.changeOptions).toHaveBeenCalledTimes(1)
      expect(state.layer.visible).toBe(false)

      harness.enabled.value = false
      await nextTick()

      expect(state.destroy).toHaveBeenCalledWith()
      expect(state.layer.visible).toBe(false)

      // the pending `changeOptions` resolves afterwards, which would insert
      // the layer again if the stale result were not discarded
      state.pending.current!.resolve()
      await flush()

      expect(state.layer.visible).toBe(false)
    } finally {
      harness.stop()
    }
  })

  it('should not leave the layer behind when the scope is disposed while the watermark is being created', async () => {
    const harness = startWatermark()

    expect(state.changeOptions).toHaveBeenCalledTimes(1)
    expect(state.layer.visible).toBe(false)

    harness.stop()

    expect(state.destroy).toHaveBeenCalledWith()
    expect(state.layer.visible).toBe(false)

    // the pending `changeOptions` resolves after the scope is disposed
    state.pending.current!.resolve()
    await flush()

    expect(state.layer.visible).toBe(false)
  })
})
