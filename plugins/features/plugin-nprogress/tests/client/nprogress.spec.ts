// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import type { nprogress as NProgressObject } from '../../src/client/nprogress.js'

type Nprogress = typeof NProgressObject

/**
 * Import a fresh copy of the module
 *
 * The progress state is kept at module scope, so every test needs its own
 * instance.
 *
 * @returns The nprogress object of the freshly imported module
 */
const importNprogress = async (): Promise<Nprogress> => {
  vi.resetModules()

  return (await import('../../src/client/nprogress.js')).nprogress
}

/**
 * Remove the rendered bar and stop the trickle loop
 *
 * @param nprogress - The nprogress object to clean up
 */
const cleanup = (nprogress: Nprogress): void => {
  nprogress.remove()
  nprogress.percent = null
  document.documentElement.classList.remove('nprogress-busy')
  document.body.innerHTML = ''
}

describe('nprogress', () => {
  it('should render the bar and mark the document as busy on start', async () => {
    const nprogress = await importNprogress()

    try {
      nprogress.start()

      expect(nprogress.isRendered()).toBe(true)
      expect(document.querySelector('#nprogress [role="bar"]')).not.toBeNull()
      expect(
        document.documentElement.classList.contains('nprogress-busy'),
      ).toBe(true)
    } finally {
      cleanup(nprogress)
    }
  })

  it('should remove the bar once it is done', async () => {
    const nprogress = await importNprogress()

    try {
      nprogress.start()
      nprogress.done(true)

      await vi.waitFor(
        () => {
          expect(nprogress.isRendered()).toBe(false)
        },
        { interval: 20, timeout: 2000 },
      )

      expect(
        document.documentElement.classList.contains('nprogress-busy'),
      ).toBe(false)
    } finally {
      cleanup(nprogress)
    }
  })

  it('should keep the bar of a new progress when a navigation starts during the fade-out', async () => {
    vi.useFakeTimers()

    const nprogress = await importNprogress()

    try {
      nprogress.start()
      nprogress.done(true)
      // the fade-out has already started to hide the bar
      await vi.advanceTimersByTimeAsync(250)
      // a new navigation starts while the finished progress is still fading out
      nprogress.start()

      // the fade-out of the finished progress takes 2 * 200ms, so the old
      // timers would have removed the bar by now
      await vi.advanceTimersByTimeAsync(600)

      expect(nprogress.isRendered()).toBe(true)
      expect(
        document.querySelector<HTMLElement>('#nprogress')!.style.opacity,
      ).not.toBe('0')
      expect(document.querySelector('#nprogress [role="bar"]')).not.toBeNull()
    } finally {
      cleanup(nprogress)
      vi.useRealTimers()
    }
  })

  it('should do nothing when it is done without being started', async () => {
    const nprogress = await importNprogress()

    try {
      const result = nprogress.done()

      expect(result).toBe(nprogress)
      expect(nprogress.isRendered()).toBe(false)
    } finally {
      cleanup(nprogress)
    }
  })

  it('should keep a single trickle loop when it is started again', async () => {
    vi.useFakeTimers()

    const nprogress = await importNprogress()
    const trickleSpy = vi.spyOn(nprogress, 'trickle')

    try {
      nprogress.start()

      // a second navigation starts before the first trickle of the first loop
      await vi.advanceTimersByTimeAsync(400)
      nprogress.start()

      // 1500ms after the restart only the loop of the restart may have
      // trickled once (at 800ms); the stale loop would have trickled at 400ms
      // and 1200ms as well
      await vi.advanceTimersByTimeAsync(1500)

      expect(trickleSpy).toHaveBeenCalledTimes(1)
    } finally {
      trickleSpy.mockRestore()
      cleanup(nprogress)
      vi.useRealTimers()
    }
  })

  it('should not keep the trickle loop of a finished progress', async () => {
    vi.useFakeTimers()

    const nprogress = await importNprogress()
    const trickleSpy = vi.spyOn(nprogress, 'trickle')

    try {
      nprogress.start()
      nprogress.done(true)

      // the bar of the finished progress is fading out
      await vi.advanceTimersByTimeAsync(400)

      // a new navigation starts while the finished progress is still fading out
      nprogress.start()
      await vi.advanceTimersByTimeAsync(1500)

      expect(trickleSpy).toHaveBeenCalledTimes(1)
    } finally {
      trickleSpy.mockRestore()
      cleanup(nprogress)
      vi.useRealTimers()
    }
  })
})
