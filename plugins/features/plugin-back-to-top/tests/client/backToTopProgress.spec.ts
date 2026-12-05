// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { RestoreClientDefines, TestApp } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'

import backToTopClientConfig from '../../src/client/config.js'
import { backToTopPlugin } from '../../src/node/index.js'

interface SizeRef {
  value: number
}

// The body and window sizes are controlled by the test, so that the scroll
// progress can be measured against a known scrollable height.
const sizeRefs = vi.hoisted((): { body: SizeRef; window: SizeRef } => ({
  body: { value: 0 },
  window: { value: 0 },
}))

vi.mock(import('@vueuse/core'), async (importOriginal) => {
  const actual = await importOriginal()
  const { ref } = await import('vue')

  sizeRefs.body = ref(0)
  sizeRefs.window = ref(0)

  return {
    ...actual,
    useElementSize: (): { height: SizeRef } => ({ height: sizeRefs.body }),
    useWindowSize: (): { height: SizeRef } => ({ height: sizeRefs.window }),
  } as unknown as typeof actual
})

interface ProgressFixture {
  app: TestApp
  restore: RestoreClientDefines
  wrapper: VueWrapper
}

const mountProgress = async (): Promise<ProgressFixture> => {
  const app = await createTestApp({ plugins: [backToTopPlugin()] })
  const restore = stubClientDefines(await collectClientDefines(app))

  const wrapper = await mountVuePress({
    clientConfigs: [backToTopClientConfig],
    content: '<p>content</p>',
    page: { frontmatter: {}, path: '/' },
  })

  await flushPromises()

  return { app, restore, wrapper }
}

describe('back to top scroll progress', () => {
  it('clamps the progress when the scroll position exceeds the scrollable height', async () => {
    const { app, restore, wrapper } = await mountProgress()

    try {
      // scrollable height: 3000 - 1000 = 2000, so 3000px would be 150%
      sizeRefs.body.value = 3000
      sizeRefs.window.value = 1000
      await flushPromises()

      document.documentElement.scrollTop = 3000
      window.dispatchEvent(new Event('scroll'))
      await flushPromises()

      const progress = wrapper.find('.vp-scroll-progress')

      expect(progress.exists()).toBe(true)
      expect(progress.attributes('aria-valuenow')).toBe('100')

      const [filled, remaining] = progress
        .find('circle')
        .attributes('stroke-dasharray')!
        .split(' ')
        .map(Number)

      // both parts of the dash array must stay valid stroke lengths
      expect(filled).toBeCloseTo(Math.PI * 100 * 0.48)
      expect(remaining).toBe(0)
    } finally {
      wrapper.unmount()
      restore()
      app.cleanup()
    }
  })
})
