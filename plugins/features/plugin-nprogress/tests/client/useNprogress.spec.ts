// @vitest-environment happy-dom
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { NavigationFailureType } from 'vue-router'

import nprogressClientConfig from '../../src/client/config.js'
import { nprogress } from '../../src/client/nprogress.js'

/**
 * Mount the client and spy on the progress bar
 *
 * @returns The test client, the spies and an unmount helper
 */
const setup = async (): Promise<{
  client: Awaited<ReturnType<typeof createTestClient>>
  doneSpy: ReturnType<typeof vi.spyOn>
  startSpy: ReturnType<typeof vi.spyOn>
  unmount: () => void
  unmountApp: () => void
}> => {
  const startSpy = vi.spyOn(nprogress, 'start')
  const doneSpy = vi.spyOn(nprogress, 'done')
  const client = await createTestClient({
    clientConfigs: [nprogressClientConfig],
    content: 'home',
    page: { path: '/' },
    routes: { '/api/': {}, '/guide/': {} },
  })
  const wrapper = await client.mount()
  let unmounted = false

  const unmountApp = (): void => {
    if (unmounted) return

    unmounted = true
    wrapper.unmount()
  }

  return {
    client,
    doneSpy,
    startSpy,
    unmountApp,
    unmount: (): void => {
      unmountApp()
      startSpy.mockRestore()
      doneSpy.mockRestore()
      nprogress.remove()
      nprogress.percent = null
    },
  }
}

/**
 * Create a promise with an external resolve function
 *
 * @returns The promise and its resolve function
 */
const createGate = (): {
  gate: Promise<void>
  open: () => void
} => {
  let open = (): void => {}

  const gate = new Promise<void>((resolve) => {
    open = resolve
  })

  return { gate, open }
}

describe('nprogress client config', () => {
  it('should start and finish the bar when navigating to a new page', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      // The initial page is already loaded
      expect(startSpy).not.toHaveBeenCalled()

      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)
    } finally {
      unmount()
    }
  })

  it('should not start the bar again for an already loaded page', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)

      // `/` and `/guide/` have both been loaded
      await client.router.push('/')
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(3)
    } finally {
      unmount()
    }
  })

  it('should not record a page whose navigation failed', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    // Abort the navigation to `/guide/`, so that it never succeeds
    const removeGuard = client.router.beforeEach(() => false)

    try {
      await client.router.push('/guide/')

      // The attempted navigation starts and finishes the bar
      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)

      removeGuard()

      // `/guide/` has not been loaded, so the bar shows up again
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(2)
      expect(doneSpy).toHaveBeenCalledTimes(2)

      // The successful navigation records `/guide/`
      await client.router.push('/')
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(2)
    } finally {
      unmount()
    }
  })

  it('should not finish the bar of a newer navigation when an older one is cancelled', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      const slowGate = createGate()
      const slowEntered = createGate()
      const newGate = createGate()
      const newEntered = createGate()

      const gates = new Map([
        ['/guide/', { entered: slowEntered, gate: slowGate }],
        ['/api/', { entered: newEntered, gate: newGate }],
      ])

      client.router.beforeEach(async (to) => {
        const navigation = gates.get(to.path)

        navigation?.entered.open()
        await navigation?.gate.gate
      })

      const slowNavigation = client.router.push('/guide/')

      await slowEntered.gate

      const newNavigation = client.router.push('/api/')

      await newEntered.gate

      // The newer navigation cancels the older one
      slowGate.open()
      await slowNavigation

      // The newer navigation is still pending, so its bar must keep running
      expect(startSpy).toHaveBeenCalledWith()
      expect(doneSpy).not.toHaveBeenCalled()
      expect(nprogress.isStarted()).toBe(true)

      newGate.open()
      await newNavigation

      expect(doneSpy).toHaveBeenCalledTimes(1)
      expect(nprogress.isStarted()).toBe(false)
    } finally {
      unmount()
    }
  })

  it('should finish the bar and not mark the page as loaded when a navigation is aborted', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      const unregister = client.router.beforeEach(() => false)

      const aborted = await client.router.push('/guide/')

      expect(aborted?.type).toBe(NavigationFailureType.aborted)
      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)
      expect(nprogress.isStarted()).toBe(false)

      unregister()

      // The aborted navigation did not load the page
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(2)
      expect(doneSpy).toHaveBeenCalledTimes(2)
    } finally {
      unmount()
    }
  })

  it('should ignore a duplicated navigation', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)

      const duplicated = await client.router.push('/guide/')

      expect(duplicated?.type).toBe(NavigationFailureType.duplicated)
      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)
    } finally {
      unmount()
    }
  })

  it('should finish the bar when a duplicated navigation cancels a pending one', async () => {
    const { client, doneSpy, unmount } = await setup()

    try {
      const slowGate = createGate()
      const slowEntered = createGate()

      client.router.beforeEach(async () => {
        slowEntered.open()
        await slowGate.gate
      })

      const slowNavigation = client.router.push('/guide/')

      await slowEntered.gate

      // Pushing the current page is a duplicated navigation, and it cancels
      // the pending navigation
      const duplicated = await client.router.push('/')

      expect(duplicated?.type).toBe(NavigationFailureType.duplicated)

      slowGate.open()
      await slowNavigation

      // No navigation is pending anymore, so the bar must be finished
      expect(doneSpy).toHaveBeenCalledTimes(1)
      expect(nprogress.isStarted()).toBe(false)
    } finally {
      unmount()
    }
  })

  it('should finish the bar when a navigation fails with an error', async () => {
    const { client, doneSpy, startSpy, unmount } = await setup()

    try {
      client.router.beforeEach(() => {
        throw new Error('navigation failed')
      })

      await expect(client.router.push('/guide/')).rejects.toThrow(
        'navigation failed',
      )

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)
      expect(nprogress.isStarted()).toBe(false)
    } finally {
      unmount()
    }
  })

  it('should unregister its router hooks when it is unmounted', async () => {
    const { client, doneSpy, startSpy, unmount, unmountApp } = await setup()

    try {
      await client.router.push('/guide/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)

      // a re-mounted client would still be tracked by a stale hook, which
      // doubles every call
      unmountApp()

      await client.router.push('/api/')

      expect(startSpy).toHaveBeenCalledTimes(1)
      expect(doneSpy).toHaveBeenCalledTimes(1)
    } finally {
      unmount()
    }
  })

  it('should finish the bar when it is unmounted during a navigation', async () => {
    const { client, unmount, unmountApp } = await setup()
    const gate = createGate()
    const entered = createGate()

    client.router.beforeEach(async () => {
      entered.open()
      await gate.gate
    })

    const navigation = client.router.push('/guide/')

    try {
      await entered.gate

      expect(nprogress.isStarted()).toBe(true)

      unmountApp()

      // the bar of the pending navigation must not be left running
      expect(nprogress.isStarted()).toBe(false)
    } finally {
      gate.open()
      await navigation
      unmount()
    }
  })
})
