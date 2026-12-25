// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import RedirectPopup from '../../src/client/components/RedirectPopup.js'
import type { RedirectPluginLocaleConfig } from '../../src/client/types.js'
import {
  statusLocalStorage,
  statusSessionStorage,
} from '../../src/client/utils/storage.js'
import type { RedirectBehaviorConfig } from '../../src/shared/index.js'

vi.mock(
  import('../../src/client/composables/setupDevServerRedirect.js'),
  () => ({ setupDevServerRedirect: (): void => {} }),
)

const config: RedirectBehaviorConfig = {
  autoLocale: false,
  config: { '/': ['en-US'], '/zh/': ['zh-CN'] },
  defaultBehavior: 'defaultLocale',
  defaultLocale: '/',
  localeFallback: true,
}

const locales: RedirectPluginLocaleConfig = {
  '/': {
    name: 'English',
    hint: 'Your primary language is $1, do you want to switch to it?',
    switch: 'Switch to $1',
    cancel: 'Cancel',
    remember: 'Remember my choice',
  },
  '/zh/': {
    name: '简体中文',
    hint: '你的首选语言是 $1，是否切换到该语言？',
    switch: '切换到 $1',
    cancel: '取消',
    remember: '记住我的选择',
  },
}

const site = {
  locales: {
    '/': { lang: 'en-US', title: 'My Site' },
    '/zh/': { lang: 'zh-CN', title: '我的站点' },
  },
  title: 'My Site',
}

const routes = {
  '/': { pageData: { path: '/', title: 'Home' } },
  '/zh/': { pageData: { path: '/zh/', title: '首页' } },
}

const AUTO_CLOSE_DELAY = 5000

// Only the timers of the countdown are faked, so that the router and the test
// client can still await real macrotasks while the popup is mounting.
const usePopupFakeTimers = (): { restore: () => void } => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
    ],
  })

  return {
    restore: (): void => {
      vi.useRealTimers()
    },
  }
}

const createPopupHost = (
  behaviorConfig: RedirectBehaviorConfig,
  localeConfig: RedirectPluginLocaleConfig,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'PopupHost',
    setup: (): (() => VNode) => () =>
      h(RedirectPopup, { config: behaviorConfig, locales: localeConfig }),
  })

const PopupHost = createPopupHost(config, locales)

interface PopupFixture {
  client: Awaited<ReturnType<typeof createTestClient>>
  wrapper: VueWrapper
}

const resetPopupState = async (languages: string[]): Promise<void> => {
  localStorage.clear()
  sessionStorage.clear()

  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: languages,
  })

  statusLocalStorage.value = {}
  statusSessionStorage.value = {}
  await nextTick()
  localStorage.clear()
  sessionStorage.clear()
}

const createPopup = async (
  host: ReturnType<typeof defineComponent> = PopupHost,
): Promise<PopupFixture> => {
  const client = await createTestClient({
    page: { path: '/zh/' },
    rootComponent: host,
    route: '/zh/',
    routes,
    site,
  })
  const wrapper = await client.mount()

  await flushPromises()

  return { client, wrapper }
}

const runtimeConfig: RedirectBehaviorConfig = {
  ...config,
  config: { '/': ['en-US'], '/zh/': ['zh-CN'], '/ja/': ['ja-JP'] },
}

const localesWithJapanese: RedirectPluginLocaleConfig = {
  ...locales,
  '/ja/': {
    name: '日本語',
    hint: 'あなたの優先言語は $1 です。この言語に切り替えますか？',
    switch: '$1 に切り替える',
    cancel: 'キャンセル',
    remember: '選択を記憶する',
  },
}

const changePreferredLanguages = async (languages: string[]): Promise<void> => {
  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: languages,
  })
  window.dispatchEvent(new Event('languagechange'))
  await flushPromises()
  await nextTick()
}

describe('redirect popup', () => {
  it('shows the switch button with the locale strings of both locales', async () => {
    await resetPopupState(['en-US', 'en'])
    const { wrapper } = await createPopup()

    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)
    expect(wrapper.find('.vp-redirect-popup-redirect-button').text()).toBe(
      'Switch to English',
    )
    expect(wrapper.find('.vp-redirect-popup-hint label').text()).toBe(
      'Remember my choice',
    )
    expect(
      wrapper.find('.vp-redirect-close-button').attributes('aria-label'),
    ).toBe('取消')
  })

  it('does not show the popup when the current locale is preferred', async () => {
    await resetPopupState(['zh-CN'])
    const { wrapper } = await createPopup()

    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(false)
  })

  it('navigates to the target locale and remembers the choice on switch', async () => {
    await resetPopupState(['en-US', 'en'])
    const { client, wrapper } = await createPopup()

    await wrapper.find('.vp-redirect-popup-redirect-button').trigger('click')
    await flushPromises()
    await nextTick()

    expect(client.router.currentRoute.value.path).toBe('/')
    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(false)
    expect(statusSessionStorage.value['/zh/']).toBe(true)
    expect(statusLocalStorage.value['/zh/']).toBeUndefined()
  })

  it('closes the popup and remembers the dismissal for the session', async () => {
    await resetPopupState(['en-US', 'en'])
    const { wrapper } = await createPopup()

    await wrapper.find('.vp-redirect-close-button').trigger('click')
    await nextTick()

    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(false)
    expect(statusSessionStorage.value['/zh/']).toBe(true)
    expect(statusLocalStorage.value['/zh/']).toBeUndefined()
  })

  it('persists the choice to localStorage when remember is checked', async () => {
    await resetPopupState(['en-US', 'en'])
    const { wrapper } = await createPopup()

    await wrapper.find('input#remember-redirect').setValue(true)
    await wrapper.find('.vp-redirect-close-button').trigger('click')
    await nextTick()

    expect(statusLocalStorage.value['/zh/']).toBe(true)
  })

  it('closes the popup when the countdown elapses', async () => {
    const withFakeTimers = usePopupFakeTimers()

    try {
      await resetPopupState(['en-US', 'en'])
      const { wrapper } = await createPopup()

      expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)

      vi.advanceTimersByTime(AUTO_CLOSE_DELAY)
      await nextTick()

      expect(wrapper.find('.vp-redirect-popup').exists()).toBe(false)
    } finally {
      withFakeTimers.restore()
    }
  })

  it('stops the countdown when it is unmounted', async () => {
    const withFakeTimers = usePopupFakeTimers()

    try {
      await resetPopupState(['en-US', 'en'])
      const { client, wrapper } = await createPopup()

      expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)

      vi.advanceTimersByTime(1000)
      await nextTick()

      const dashOffset = Number(
        wrapper
          .find('.vp-redirect-progress-ring')
          .attributes('stroke-dashoffset'),
      )

      expect(dashOffset).toBeGreaterThan(0)

      // Unmounting the app resets the router of the test client to its start
      // location, so the navigation is observed through the router call.
      const replace = vi.spyOn(client.router, 'replace')

      wrapper.unmount()

      // Both the progress interval and the auto close timeout are gone, so the
      // progress can no longer be updated.
      expect(vi.getTimerCount()).toBe(0)

      vi.advanceTimersByTime(AUTO_CLOSE_DELAY)
      await nextTick()

      expect(replace).not.toHaveBeenCalled()
      expect(statusSessionStorage.value['/zh/']).toBeUndefined()
    } finally {
      withFakeTimers.restore()
    }
  })

  it('closes the popup when a language change makes the target locale missing', async () => {
    await resetPopupState(['en-US', 'en'])
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const { wrapper } = await createPopup(
        createPopupHost(runtimeConfig, locales),
      )

      expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)
      expect(wrapper.find('.vp-redirect-popup-redirect-button').text()).toBe(
        'Switch to English',
      )

      // The new preferred language resolves to `/ja/`, which is only listed in
      // the locale config but has no site locale data.
      await changePreferredLanguages(['ja-JP', 'ja'])

      expect(wrapper.find('.vp-redirect-popup').exists()).toBe(false)
      expect(statusSessionStorage.value['/zh/']).toBeUndefined()
    } finally {
      warn.mockRestore()
    }
  })

  it('keeps the popup when a language change keeps the target locale defined', async () => {
    await resetPopupState(['en-US', 'en'])

    const { wrapper } = await createPopup(
      createPopupHost(runtimeConfig, localesWithJapanese),
    )

    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)
    expect(wrapper.find('.vp-redirect-popup-redirect-button').text()).toBe(
      'Switch to English',
    )

    await changePreferredLanguages(['ja-JP', 'ja'])

    expect(wrapper.find('.vp-redirect-popup').exists()).toBe(true)
    expect(wrapper.find('.vp-redirect-popup-redirect-button').text()).toBe(
      '日本語 に切り替える',
    )
  })
})
