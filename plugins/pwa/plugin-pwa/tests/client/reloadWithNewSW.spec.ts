// @vitest-environment happy-dom
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'

interface ReloadContext {
  addEventListener: Mock<(type: string, listener: () => void) => void>
  controllerChangeListeners: (() => void)[]
  reload: Mock<() => void>
  reloadWithNewSW: (registration?: ServiceWorkerRegistration | null) => void
}

const createWorker = (): {
  postMessage: Mock<(message: unknown, transfer: unknown[]) => void>
} => ({
  postMessage: vi.fn<(message: unknown, transfer: unknown[]) => void>(),
})

const setup = async (): Promise<ReloadContext> => {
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

  Object.defineProperty(window.navigator, 'serviceWorker', {
    configurable: true,
    value: { addEventListener },
  })

  const { reloadWithNewSW } =
    await import('../../src/client/utils/reloadWithNewSW.js')

  return {
    addEventListener,
    controllerChangeListeners,
    reload,
    reloadWithNewSW,
  }
}

describe('reloading with a new service worker', () => {
  it('activates the waiting worker and reloads after it takes control', async () => {
    const { controllerChangeListeners, reload, reloadWithNewSW } = await setup()
    const waiting = createWorker()

    reloadWithNewSW({ waiting } as unknown as ServiceWorkerRegistration)

    // The waiting worker must be activated before the page reloads
    expect(waiting.postMessage).toHaveBeenCalledTimes(1)
    expect(waiting.postMessage).toHaveBeenCalledWith(
      { type: 'SKIP_WAITING' },
      expect.any(Array),
    )
    expect(reload).not.toHaveBeenCalled()

    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('activates the installing worker when nothing is waiting yet', async () => {
    const { controllerChangeListeners, reload, reloadWithNewSW } = await setup()
    const installing = createWorker()

    reloadWithNewSW({ installing } as unknown as ServiceWorkerRegistration)

    expect(installing.postMessage).toHaveBeenCalledWith(
      { type: 'SKIP_WAITING' },
      expect.any(Array),
    )
    expect(reload).not.toHaveBeenCalled()

    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads directly when there is no pending worker', async () => {
    const { addEventListener, reload, reloadWithNewSW } = await setup()

    reloadWithNewSW({
      installing: null,
      waiting: null,
    } as unknown as ServiceWorkerRegistration)

    expect(reload).toHaveBeenCalledTimes(1)
    expect(addEventListener).not.toHaveBeenCalled()
  })

  it('reloads directly when there is no registration', async () => {
    const { addEventListener, reload, reloadWithNewSW } = await setup()

    reloadWithNewSW(null)

    expect(reload).toHaveBeenCalledTimes(1)
    expect(addEventListener).not.toHaveBeenCalled()
  })

  it('reloads only once when the update is applied repeatedly', async () => {
    const { controllerChangeListeners, reload, reloadWithNewSW } = await setup()
    const registration = {
      waiting: createWorker(),
    } as unknown as ServiceWorkerRegistration

    reloadWithNewSW(registration)
    reloadWithNewSW(registration)

    for (const listener of controllerChangeListeners) listener()
    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads only once when triggered repeatedly without a pending worker', async () => {
    const { reload, reloadWithNewSW } = await setup()

    reloadWithNewSW(null)
    reloadWithNewSW(null)

    expect(reload).toHaveBeenCalledTimes(1)
  })
})
