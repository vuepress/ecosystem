// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { TestApp } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'

import backToTopClientConfig from '../../src/client/config.js'
import { backToTopPlugin } from '../../src/node/index.js'

const originalResizeObserver = globalThis.ResizeObserver

/** Listeners that the component may install while it is alive */
interface ListenerTracking {
  /** Amount of `ResizeObserver` instances created, whatever they observe */
  readonly resizeObservers: number
  /** Elements that are currently observed */
  readonly observedElements: Element[]
  /** Amount of `resize` listeners added to the window */
  readonly windowResizeListeners: number
  /**
   * Stop the tracking
   *
   * @returns Nothing
   */
  readonly stop: () => void
}

/**
 * Count the `ResizeObserver` instances and the window `resize` listeners that
 * are created while the component is mounted
 *
 * @returns The getters of the counters and the function that stops the tracking
 */
const trackListeners = (): ListenerTracking => {
  let resizeObservers = 0
  const observedElements: Element[] = []

  class ResizeObserverStub {
    observed: Element[] = []

    constructor() {
      resizeObservers += 1
    }

    observe(target: Element): void {
      this.observed.push(target)
      observedElements.push(target)
    }

    unobserve(target: Element): void {
      this.observed = this.observed.filter((element) => element !== target)
    }

    disconnect(): void {
      this.observed = []
    }
  }

  // `useResizeObserver` resolves `ResizeObserver` from the global scope
  globalThis.ResizeObserver = ResizeObserverStub

  const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

  return {
    get resizeObservers(): number {
      return resizeObservers
    },
    get observedElements(): Element[] {
      return observedElements
    },
    get windowResizeListeners(): number {
      return addEventListenerSpy.mock.calls.filter(
        ([type]) => type === 'resize',
      ).length
    },
    stop: (): void => {
      globalThis.ResizeObserver = originalResizeObserver
      addEventListenerSpy.mockRestore()
    },
  }
}

interface MountedBackToTop {
  app: TestApp
  restoreDefines: () => void
  wrapper: VueWrapper
}

/**
 * Mount the plugin with the given progress option
 *
 * @param progress - Whether the scroll progress is enabled
 * @returns The mounted client, the test app and the function that restores the
 *   defines
 */
const mountBackToTop = async (progress: boolean): Promise<MountedBackToTop> => {
  const app = await createTestApp({ plugins: [backToTopPlugin({ progress })] })
  const restoreDefines = stubClientDefines(await collectClientDefines(app))

  const wrapper = await mountVuePress({
    clientConfigs: [backToTopClientConfig],
    content: '<p>content</p>',
    page: { frontmatter: {}, path: '/' },
  })

  // the observer is created once `onMounted` has assigned the body element
  await flushPromises()
  await flushPromises()

  return { app, restoreDefines, wrapper }
}

describe('back to top listeners', () => {
  it('should observe the body and listen to resize when the progress is enabled', async () => {
    const tracking = trackListeners()
    const mounted = await mountBackToTop(true)

    try {
      // the progress needs the page height and the viewport height
      expect(tracking.resizeObservers).toBeGreaterThan(0)
      // the observed box is the body, which follows the page content
      expect(tracking.observedElements).toContain(document.body)
      expect(tracking.windowResizeListeners).toBeGreaterThan(0)
    } finally {
      mounted.wrapper.unmount()
      mounted.restoreDefines()
      mounted.app.cleanup()
      tracking.stop()
    }
  })

  it('should not observe the body nor listen to resize when the progress is disabled', async () => {
    const tracking = trackListeners()
    const mounted = await mountBackToTop(false)

    try {
      // `progress: false` renders no ring, so nothing needs to be measured
      expect(tracking.resizeObservers).toBe(0)
      expect(tracking.observedElements).toStrictEqual([])
      expect(tracking.windowResizeListeners).toBe(0)
    } finally {
      mounted.wrapper.unmount()
      mounted.restoreDefines()
      mounted.app.cleanup()
      tracking.stop()
    }
  })
})
