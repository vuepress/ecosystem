import { describe, expect, it, vi } from 'vitest'
import type { Ref } from 'vue'
import { effectScope, nextTick, ref } from 'vue'

import { setupWatermark } from '../../src/client/composables/setupWatermark.js'
import type { WatermarkOptions } from '../../src/client/helpers/index.js'

const state = vi.hoisted(() => {
  interface Deferred {
    promise: Promise<void>
    reject: (error: unknown) => void
    resolve: () => void
  }

  const createDeferred = (): Deferred => {
    let rejectDeferred!: (error: unknown) => void
    let resolveDeferred!: () => void
    const promise = new Promise<void>((resolve, reject) => {
      rejectDeferred = reject
      resolveDeferred = resolve
    })

    return { promise, reject: rejectDeferred, resolve: resolveDeferred }
  }

  // The layer is inserted only when `changeOptions` resolves, which in the real
  // library happens after the configured watermark image has been loaded.
  const layer = { visible: false }
  // A deferred per `changeOptions` call, so that the test controls when the
  // watermark image of each call finishes loading.
  const pending: Deferred[] = []

  return {
    createDeferred,
    layer,
    pending,
    changeOptions: vi.fn<(options: WatermarkOptions) => Promise<void>>(
      async () => {
        const deferred = createDeferred()

        pending.push(deferred)
        await deferred.promise
        layer.visible = true
      },
    ),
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
  options: Ref<WatermarkOptions>
  stop: () => void
}

/**
 * Start the watermark composable with a pending `changeOptions` call
 *
 * @param initialOptions - The initial watermark options / 初始水印选项
 * @returns The reactive `enabled` flag, the options ref and the stop handler of
 *   the scope
 */
const startWatermark = (initialOptions: WatermarkOptions = {}): RaceHarness => {
  ;(globalThis as Record<string, unknown>).__VUEPRESS_SSR__ = false
  state.locale = ref({ title: 'Test Site' })
  state.pending.length = 0
  state.layer.visible = false
  state.changeOptions.mockClear()
  state.destroy.mockClear()

  const options = ref<WatermarkOptions>(initialOptions)
  const enabled = ref(true)
  const scope = effectScope()

  scope.run(() => {
    setupWatermark(options, enabled)
  })

  return {
    enabled,
    options,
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
      state.pending[0].resolve()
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
    state.pending[0].resolve()
    await flush()

    expect(state.layer.visible).toBe(false)
  })

  it('should apply the newest options only after the pending run settles', async () => {
    const harness = startWatermark()

    try {
      expect(state.pending).toHaveLength(1)

      // request newer options while the first run is still waiting for its
      // watermark image
      harness.options.value = { content: 'Newer watermark' }
      await nextTick()
      await flush()

      // `watermark-js-plus` swaps the canvas and the options synchronously and
      // skips a creation that is already running, so the updates must not
      // overlap: the second `changeOptions` call has to wait for the first one
      expect(state.pending).toHaveLength(1)

      state.pending[0].resolve()
      await flush()

      // the pending request is replayed with the newest options once the stale
      // run has settled
      expect(state.pending).toHaveLength(2)
      expect(state.changeOptions.mock.calls[1][0]).toMatchObject({
        content: 'Newer watermark',
      })

      state.pending[1].resolve()
      await flush()

      expect(state.layer.visible).toBe(true)
    } finally {
      harness.stop()
    }
  })

  it('should replay the newest options when the pending run fails', async () => {
    const harness = startWatermark()

    try {
      expect(state.pending).toHaveLength(1)

      harness.options.value = { content: 'Newer watermark' }
      await flush()

      // the newest request is recorded while the first one is still loading
      expect(state.pending).toHaveLength(1)

      // the first watermark image fails to load, which would otherwise drop the
      // coalesced newest request
      state.pending[0].reject(new Error('watermark image failed to load'))
      await flush()

      expect(state.changeOptions).toHaveBeenCalledTimes(2)
      expect(state.changeOptions.mock.calls[1][0]).toMatchObject({
        content: 'Newer watermark',
      })

      state.pending[1].resolve()
      await flush()

      expect(state.layer.visible).toBe(true)
    } finally {
      harness.stop()
    }
  })
})
