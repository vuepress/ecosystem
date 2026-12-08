// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import mitt from 'mitt'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick, provide } from 'vue'

import { PwaFoundPopup } from '../../src/client/components/PwaFoundPopup.js'
import { pwaEventSymbol } from '../../src/client/composables/usePwaEvent.js'
import type { PwaEvent } from '../../src/client/composables/usePwaEvent.js'
import type { PwaPluginLocaleData } from '../../src/shared/index.js'

const locale: PwaPluginLocaleData = {
  cancel: 'Cancel',
  close: 'Close',
  desc: 'Description',
  explain: 'Explanation',
  feature: 'Features',
  gotIt: 'Got it!',
  hint: 'New content found',
  install: 'Install',
  iOSInstall: 'Install on iOS',
  nextImage: 'Next image',
  prevImage: 'Previous image',
  update: 'New content is ready',
}

const locales = { '/': locale }

const createWorker = (): {
  postMessage: Mock<(message: unknown, transfer: unknown[]) => void>
} => ({
  postMessage: vi.fn<(message: unknown, transfer: unknown[]) => void>(),
})

const stubServiceWorker = (
  registration: Record<string, unknown>,
): (() => void)[] => {
  const controllerChangeListeners: (() => void)[] = []
  const addEventListener = vi.fn<(type: string, listener: () => void) => void>(
    (type, listener) => {
      if (type === 'controllerchange') controllerChangeListeners.push(listener)
    },
  )
  const getRegistration = vi
    .fn<() => Promise<ServiceWorkerRegistration | undefined>>()
    .mockResolvedValue(registration as unknown as ServiceWorkerRegistration)

  Object.defineProperty(window.navigator, 'serviceWorker', {
    configurable: true,
    value: { addEventListener, controller: {}, getRegistration },
  })

  return controllerChangeListeners
}

const createPopupProbe = (
  event: PwaEvent,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'PwaFoundPopupProbe',
    setup() {
      provide(pwaEventSymbol, event)

      return (): VNode => h(PwaFoundPopup, { locales })
    },
  })

describe('the found update hint', () => {
  it('shows the hint when an update is found by an active service worker', async () => {
    vi.restoreAllMocks()

    const event: PwaEvent = mitt()
    const registration = { active: {}, installing: null, waiting: null }

    stubServiceWorker(registration)

    const wrapper = await mountVuePress({
      rootComponent: createPopupProbe(event),
    })

    expect(wrapper.find('button.vp-pwa-hint-popup').exists()).toBe(false)

    event.emit(
      'updatefound',
      registration as unknown as ServiceWorkerRegistration,
    )
    await flushPromises()
    await nextTick()

    expect(wrapper.find('button.vp-pwa-hint-popup').exists()).toBe(true)
    expect(wrapper.text()).toContain(locale.hint)
  })

  it('activates the waiting worker and reloads after it takes control', async () => {
    vi.restoreAllMocks()

    const event: PwaEvent = mitt()
    const waiting = createWorker()
    const registration = { active: {}, installing: null, waiting }

    const controllerChangeListeners = stubServiceWorker(registration)
    const reload = vi
      .spyOn(window.location, 'reload')
      .mockImplementation(() => {})

    const wrapper = await mountVuePress({
      rootComponent: createPopupProbe(event),
    })

    event.emit(
      'updatefound',
      registration as unknown as ServiceWorkerRegistration,
    )
    await flushPromises()

    const button = wrapper.find('button.vp-pwa-hint-popup')

    expect(button.exists()).toBe(true)

    await button.trigger('click')
    await flushPromises()

    // The waiting worker must be activated before the page reloads
    expect(waiting.postMessage).toHaveBeenCalledWith(
      { type: 'SKIP_WAITING' },
      expect.any(Array),
    )
    expect(reload).not.toHaveBeenCalled()

    for (const listener of controllerChangeListeners) listener()

    expect(reload).toHaveBeenCalledTimes(1)
    expect(wrapper.find('button.vp-pwa-hint-popup').exists()).toBe(false)
  })
})
