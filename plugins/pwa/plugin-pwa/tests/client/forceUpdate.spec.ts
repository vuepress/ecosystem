// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'

interface TestRegistration {
  active: Record<string, never> | null
  addEventListener: Mock<(type: string, listener: () => void) => void>
  installing: unknown
  updateFoundListeners: (() => void)[]
  waiting: unknown
}

interface ForceUpdateContext {
  addEventListener: Mock<(type: string, listener: () => void) => void>
  controllerChangeListeners: (() => void)[]
  forceUpdate: () => void
  reload: Mock<() => void>
}

const createWorker = (): {
  postMessage: Mock<(message: unknown, transfer: unknown[]) => void>
} => ({
  postMessage: vi.fn<(message: unknown, transfer: unknown[]) => void>(),
})

const createRegistration = (): TestRegistration => {
  const updateFoundListeners: (() => void)[] = []

  return {
    active: {},
    addEventListener: vi.fn<(type: string, listener: () => void) => void>(
      (type, listener) => {
        if (type === 'updatefound') updateFoundListeners.push(listener)
      },
    ),
    installing: null,
    updateFoundListeners,
    waiting: null,
  }
}

const setup = async (registration?: unknown): Promise<ForceUpdateContext> => {
  vi.restoreAllMocks()

  // Each test needs a fresh module, as the page is reloaded at most once
  vi.resetModules()

  const reload = vi
    .spyOn(window.location, 'reload')
    .mockImplementation(() => {})

  const controllerChangeListeners: (() => void)[] = []
  const addEventListener = vi.fn<(type: string, listener: () => void) => void>(
    (type, listener) => {
      if (type === 'controllerchange') controllerChangeListeners.push(listener)
    },
  )

  const getRegistration = vi
    .fn<() => Promise<ServiceWorkerRegistration | undefined>>()
    .mockResolvedValue(registration as ServiceWorkerRegistration | undefined)

  Object.defineProperty(window.navigator, 'serviceWorker', {
    configurable: true,
    value: { addEventListener, controller: {}, getRegistration },
  })

  const { forceUpdate } = await import('../../src/client/utils/forceUpdate.js')

  return {
    addEventListener,
    controllerChangeListeners,
    forceUpdate,
    reload,
  }
}

describe('forcing a page update', () => {
  it('activates the waiting worker instead of reloading immediately', async () => {
    const registration = createRegistration()
    const waiting = createWorker()

    registration.waiting = waiting
    const { controllerChangeListeners, forceUpdate, reload } =
      await setup(registration)

    forceUpdate()
    await flushPromises()

    expect(waiting.postMessage).toHaveBeenCalledWith(
      { type: 'SKIP_WAITING' },
      expect.any(Array),
    )
    expect(reload).not.toHaveBeenCalled()

    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('waits for the new worker to take control when an update is found', async () => {
    const registration = createRegistration()
    const { controllerChangeListeners, forceUpdate, reload } =
      await setup(registration)

    forceUpdate()
    await flushPromises()

    expect(registration.addEventListener).toHaveBeenCalledWith(
      'updatefound',
      expect.any(Function),
    )
    expect(reload).not.toHaveBeenCalled()

    const installing = createWorker()

    registration.installing = installing
    for (const listener of registration.updateFoundListeners) listener()

    expect(installing.postMessage).toHaveBeenCalledWith(
      { type: 'SKIP_WAITING' },
      expect.any(Array),
    )
    expect(reload).not.toHaveBeenCalled()

    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('does nothing when no service worker is active', async () => {
    const registration = createRegistration()

    registration.active = null
    const { forceUpdate, reload } = await setup(registration)

    forceUpdate()
    await flushPromises()

    expect(registration.addEventListener).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
  })

  it('does nothing when the service worker is not registered', async () => {
    const { forceUpdate, reload } = await setup()

    forceUpdate()
    await flushPromises()

    expect(reload).not.toHaveBeenCalled()
  })
})
