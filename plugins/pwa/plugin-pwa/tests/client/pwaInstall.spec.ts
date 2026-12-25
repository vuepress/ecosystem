// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Mock } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import { PwaInstall } from '../../src/client/components/PwaInstall.js'
import type { PwaPluginLocaleData } from '../../src/shared/index.js'

// oxlint-disable vitest/no-hooks -- the navigator and media query stubs of each test are cleaned up after it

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

const IPHONE_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

const DESKTOP_CHROME_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const PwaInstallProbe = defineComponent({
  name: 'PwaInstallProbe',
  setup: () => (): VNode => h(PwaInstall, { locales }),
})

const navigatorOverrides = new Set<string>()

const overrideNavigator = (key: string, value: unknown): void => {
  Object.defineProperty(window.navigator, key, {
    configurable: true,
    value,
  })
  navigatorOverrides.add(key)
}

interface StandaloneStub {
  setStandalone: (standalone: boolean) => void
}

// stub `matchMedia` so that `(display-mode: standalone)` follows the given state
const stubStandalone = (standalone: boolean): StandaloneStub => {
  const listeners: ((event: MediaQueryListEvent) => void)[] = []
  let matches = standalone

  const createMediaQueryList = (query: string): MediaQueryList => {
    const mediaQueryList = {
      get matches(): boolean {
        return matches && query.includes('standalone')
      },
      media: query,
      onchange: null,
      addEventListener: (
        type: string,
        listener: (event: MediaQueryListEvent) => void,
      ): void => {
        if (type === 'change') listeners.push(listener)
      },
      removeEventListener: (
        type: string,
        listener: (event: MediaQueryListEvent) => void,
      ): void => {
        if (type !== 'change') return

        const index = listeners.indexOf(listener)

        if (index !== -1) listeners.splice(index, 1)
      },
      // deprecated listener API, kept for older browsers
      addListener: (listener: (event: MediaQueryListEvent) => void): void => {
        listeners.push(listener)
      },
      removeListener: (
        listener: (event: MediaQueryListEvent) => void,
      ): void => {
        const index = listeners.indexOf(listener)

        if (index !== -1) listeners.splice(index, 1)
      },
      dispatchEvent: (): boolean => false,
    }

    return mediaQueryList as unknown as MediaQueryList
  }

  vi.stubGlobal('matchMedia', createMediaQueryList)

  return {
    setStandalone: (value: boolean): void => {
      matches = value

      for (const listener of listeners)
        listener({ matches: value } as MediaQueryListEvent)
    },
  }
}

// dispatch a `beforeinstallprompt` event, like an installable browser does
const dispatchInstallPrompt = async (): Promise<{
  event: Event
  prompt: Mock<() => void>
}> => {
  const prompt = vi.fn<() => void>()

  const event = Object.assign(new Event('beforeinstallprompt'), {
    platforms: 'web',
    prompt,
    userChoice: Promise.resolve({ outcome: 'accepted' as const }),
  })

  window.dispatchEvent(event)
  await nextTick()

  return { event, prompt }
}

const mountedWrappers: VueWrapper[] = []

const mountPwaInstall = async (): Promise<VueWrapper> => {
  const wrapper = await mountVuePress({ rootComponent: PwaInstallProbe })

  mountedWrappers.push(wrapper)

  return wrapper
}

const getInstallButton = (
  wrapper: VueWrapper,
): ReturnType<VueWrapper['find']> =>
  wrapper.find('#pwa-install button.vp-pwa-install-modal-button')

// the classes of the plugin are global, so every one of them must be namespaced
const collectClasses = (element: Element): string[] =>
  [element, ...element.querySelectorAll('[class]')].flatMap((node) =>
    (node.getAttribute('class') ?? '').split(/\s+/u).filter(Boolean),
  )

describe('the PWA install entry', () => {
  beforeEach(() => {
    localStorage.clear()

    // keep the modal from requesting the network for its manifest
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof globalThis.fetch>().mockResolvedValue({
        json: () => Promise.resolve({ name: 'Test App', short_name: 'Test' }),
      } as Response),
    )

    overrideNavigator('userAgent', DESKTOP_CHROME_UA)
    overrideNavigator('maxTouchPoints', 0)
  })

  afterEach(() => {
    while (mountedWrappers.length > 0) mountedWrappers.pop()?.unmount()

    for (const key of navigatorOverrides)
      Reflect.deleteProperty(window.navigator, key)

    navigatorOverrides.clear()
    vi.unstubAllGlobals()
  })

  it('shows the install button on beforeinstallprompt and opens the modal on click', async () => {
    stubStandalone(false)

    const wrapper = await mountPwaInstall()

    expect(getInstallButton(wrapper).exists()).toBe(false)

    const { prompt } = await dispatchInstallPrompt()
    await flushPromises()

    expect(getInstallButton(wrapper).exists()).toBe(true)

    await getInstallButton(wrapper).trigger('click')
    await nextTick()

    // in a browser that can install the PWA, the modal shows the install action
    expect(
      (wrapper.find('#install-modal-wrapper').element as HTMLElement).style
        .display,
    ).toBe('block')
    expect(wrapper.find('.vp-pwa-install-button').exists()).toBe(true)
    expect(wrapper.find('.vp-pwa-install-ios-text').exists()).toBe(false)

    await wrapper.find('.vp-pwa-install-button').trigger('click')
    await flushPromises()

    expect(prompt).toHaveBeenCalledTimes(1)
  })

  it('namespaces every class of the install entry and the modal with vp-', async () => {
    stubStandalone(false)
    localStorage.setItem(
      'manifest',
      JSON.stringify({
        name: 'Test App',
        short_name: 'Test',
        description: 'A test app',
        features: ['Works offline'],
        icons: [{ src: '/logo.png' }],
        screenshots: [{ src: '/screenshot.png' }],
      }),
    )

    const wrapper = await mountPwaInstall()

    await dispatchInstallPrompt()
    await flushPromises()
    await getInstallButton(wrapper).trigger('click')
    await flushPromises()

    const classes = collectClasses(wrapper.element as Element)

    expect(classes.length).toBeGreaterThan(0)
    expect(classes.filter((name) => !name.startsWith('vp-'))).toStrictEqual([])

    // the modal of an installable browser exposes the install action
    expect(wrapper.find('.vp-pwa-install-button').exists()).toBe(true)
  })

  it('fetches the manifest only when the modal is opened', async () => {
    localStorage.clear()
    stubStandalone(false)

    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue({
      json: () => Promise.resolve({ name: 'Fetched App' }),
    } as Response)

    vi.stubGlobal('fetch', fetch)

    const wrapper = await mountPwaInstall()

    // the installation entry must not request the manifest of every page it is
    // rendered on, the modal is the only consumer
    expect(fetch).not.toHaveBeenCalled()

    await dispatchInstallPrompt()
    await flushPromises()
    await getInstallButton(wrapper).trigger('click')
    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(JSON.parse(localStorage.getItem('manifest')!)).toMatchObject({
      manifest: { name: 'Fetched App' },
      timestamp: expect.any(Number),
    })

    // the manifest is cached in the storage, a second open reuses it
    await wrapper.find('.vp-pwa-install-background').trigger('click')
    await nextTick()
    await getInstallButton(wrapper).trigger('click')
    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('does not show the install button when the site is already installed', async () => {
    // installed while the page is open: the display mode changes to standalone
    const stub = stubStandalone(false)

    const mountedWrapper = await mountPwaInstall()

    await dispatchInstallPrompt()
    await flushPromises()

    expect(getInstallButton(mountedWrapper).exists()).toBe(true)

    stub.setStandalone(true)
    await nextTick()

    expect(getInstallButton(mountedWrapper).exists()).toBe(false)

    mountedWrapper.unmount()
    mountedWrappers.pop()

    // installed according to the display mode media query
    stubStandalone(true)

    const displayModeWrapper = await mountPwaInstall()

    await dispatchInstallPrompt()
    await flushPromises()

    expect(getInstallButton(displayModeWrapper).exists()).toBe(false)

    displayModeWrapper.unmount()
    mountedWrappers.pop()

    // installed according to the iOS navigator flag
    stubStandalone(false)
    overrideNavigator('userAgent', IPHONE_SAFARI_UA)
    overrideNavigator('maxTouchPoints', 5)
    overrideNavigator('standalone', true)

    const iosWrapper = await mountPwaInstall()

    await dispatchInstallPrompt()
    await flushPromises()

    expect(getInstallButton(iosWrapper).exists()).toBe(false)
  })

  it('shows the iOS hint on iOS Safari and never hints again', async () => {
    stubStandalone(false)
    overrideNavigator('userAgent', IPHONE_SAFARI_UA)
    overrideNavigator('maxTouchPoints', 5)

    const wrapper = await mountPwaInstall()

    // no beforeinstallprompt is fired on iOS, the hint alone shows the button
    expect(getInstallButton(wrapper).exists()).toBe(true)

    await getInstallButton(wrapper).trigger('click')
    await nextTick()

    expect(
      (wrapper.find('#install-modal-wrapper').element as HTMLElement).style
        .display,
    ).toBe('block')
    expect(wrapper.find('.vp-pwa-install-ios-text').exists()).toBe(true)
    expect(wrapper.find('.vp-pwa-install-success').exists()).toBe(true)
    expect(wrapper.find('.vp-pwa-install-button-wrapper').exists()).toBe(false)

    await wrapper.find('.vp-pwa-install-ios-text').trigger('click')
    await flushPromises()

    expect(localStorage.getItem('iOS-pwa-hint')).toBe('hinted')
    expect(getInstallButton(wrapper).exists()).toBe(false)

    // the hint is only shown once
    wrapper.unmount()
    mountedWrappers.pop()

    const rerenderedWrapper = await mountPwaInstall()

    expect(getInstallButton(rerenderedWrapper).exists()).toBe(false)
  })

  it('removes the install button after the appinstalled event', async () => {
    stubStandalone(false)

    const wrapper = await mountPwaInstall()

    await dispatchInstallPrompt()
    await flushPromises()

    expect(getInstallButton(wrapper).exists()).toBe(true)

    window.dispatchEvent(new Event('appinstalled'))
    await nextTick()

    expect(getInstallButton(wrapper).exists()).toBe(false)
  })
})
