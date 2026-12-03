import { describe, expect, it, vi } from 'vitest'
import type { Ref } from 'vue'
import { effectScope, nextTick, ref } from 'vue'

import { setupWatermark } from '../../src/client/composables/setupWatermark.js'

const state = vi.hoisted(() => ({
  changeOptions: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  destroy: vi.fn<() => void>(),
  locale: undefined as Ref<{ title: string }> | undefined,
}))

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

interface WatermarkHarness {
  enabled: Ref<boolean>
  stop: () => void
}

const startWatermark = (
  options: Parameters<typeof setupWatermark>[0],
): WatermarkHarness => {
  ;(globalThis as Record<string, unknown>).__VUEPRESS_SSR__ = false
  state.locale = ref({ title: 'Test Site' })
  state.changeOptions.mockClear()
  state.destroy.mockClear()

  const enabled = ref(true)
  const scope = effectScope()

  scope.run(() => {
    setupWatermark(options, enabled)
  })

  return {
    enabled,
    stop: (): void => {
      scope.stop()
      delete (globalThis as Record<string, unknown>).__VUEPRESS_SSR__
    },
  }
}

const getLastContent = (): unknown =>
  (
    state.changeOptions.mock.lastCall as [{ content?: unknown }] | undefined
  )?.[0].content

describe('watermark content', () => {
  it('should update the default content when the site title changes', async () => {
    const harness = startWatermark(ref({}))

    try {
      await nextTick()

      expect(getLastContent()).toBe('Test Site')

      state.locale!.value = { title: '中文站点' }

      await nextTick()

      expect(getLastContent()).toBe('中文站点')
    } finally {
      harness.stop()
    }
  })

  it('should keep an explicit content when the site title changes', async () => {
    const harness = startWatermark(ref({ content: 'Custom Content' }))

    try {
      await nextTick()

      expect(getLastContent()).toBe('Custom Content')

      state.locale!.value = { title: '中文站点' }

      await nextTick()

      expect(getLastContent()).toBe('Custom Content')
    } finally {
      harness.stop()
    }
  })

  it('should destroy the watermark when it is disabled', async () => {
    const harness = startWatermark(ref({}))

    try {
      await nextTick()

      harness.enabled.value = false

      await nextTick()

      expect(state.destroy).toHaveBeenCalledTimes(1)
    } finally {
      harness.stop()
    }
  })
})
