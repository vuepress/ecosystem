import type DocSearchJs from '@docsearch/js'
import type { DocSearchProps } from '@docsearch/js'
// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type {
  createTestClient as createTestClientFn,
  mountVuePress as mountVuePressFn,
} from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, resolveComponent } from 'vue'
import type { ClientConfig } from 'vuepress/client'

import { docsearchPlugin } from '../../src/node/index.js'

const { destroyMock, docsearchMock, openMock } = vi.hoisted(() => ({
  destroyMock: vi.fn<() => void>(),
  docsearchMock: vi.fn<() => { destroy: () => void; open: () => void }>(),
  openMock: vi.fn<() => void>(),
}))

type DocSearchJsModule = Partial<{ default: typeof DocSearchJs }>

vi.mock(
  import('@docsearch/js'),
  () => ({ default: docsearchMock }) as unknown as DocSearchJsModule,
)

/** Host that renders the `SearchBox` component registered by the config */
const SearchBoxHost: Component = defineComponent({
  name: 'SearchBoxHost',
  setup: (): (() => VNode) => () => h(resolveComponent('SearchBox')),
})

const site = {
  locales: {
    '/': { lang: 'en-US' },
    '/zh/': { lang: 'zh-CN' },
  },
}

let clientConfig: ClientConfig
let defineDocSearchConfig: (options: {
  keyboardShortcuts?: DocSearchProps['keyboardShortcuts']
  translations?: { button?: { buttonText?: string } }
}) => void
let mountVuePress: typeof mountVuePressFn
let createTestClient: typeof createTestClientFn

let setupPromise: Promise<void> | undefined

/**
 * Create the test app and load the client modules once for the suite
 *
 * @returns A promise resolved once the suite is ready
 */
const setup = async (): Promise<void> => {
  setupPromise ??= (async (): Promise<void> => {
    const app = await createTestApp({
      locales: site.locales,
      plugins: [
        docsearchPlugin({
          apiKey: 'API_KEY',
          appId: 'APP_ID',
          indices: ['docs'],
          locales: {
            '/zh/': { translations: { button: { buttonText: '自定义搜索' } } },
          },
        }),
      ],
    })

    stubClientDefines(await collectClientDefines(app))

    // The client modules read the defines at module scope, so they must be
    // imported after the defines are stubbed.
    vi.resetModules()

    const { createTestClient: createClient, mountVuePress: mount } =
      await import('@vuepress/test-utils/client')
    const {
      DocSearch,
      defineDocSearchConfig: defineConfig,
      injectDocSearchConfig,
    } = await import('../../src/client/index.js')

    createTestClient = createClient
    mountVuePress = mount
    defineDocSearchConfig = defineConfig

    // The generated client config registers the search box and injects the
    // options; this mirrors it without the styles.
    clientConfig = {
      enhance: ({ app: clientApp }): void => {
        injectDocSearchConfig(clientApp)
        clientApp.component('SearchBox', DocSearch)
      },
    }
  })()

  await setupPromise
}

/** Reset the state left over by the previous test */
const resetState = (): void => {
  docsearchMock.mockReset()
  openMock.mockReset()
  destroyMock.mockReset()
  docsearchMock.mockReturnValue({ destroy: destroyMock, open: openMock })
  document.body.innerHTML = ''
  document.head.innerHTML = ''
  defineDocSearchConfig({})
}

describe('docsearch client config', () => {
  it('should render the localized search button in SSR', async () => {
    await setup()
    resetState()

    const { renderVuePress } = await import('@vuepress/test-utils/client')

    const html = await renderVuePress({
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    expect(html).toContain('class="docsearch-placeholder"')
    expect(html).toContain('id="docsearch-container"')
    expect(html).toContain('DocSearch-Button')
    expect(html).toContain('Search')
  })

  it('should use the locale strings defined in Node', async () => {
    await setup()
    resetState()

    const { renderVuePress } = await import('@vuepress/test-utils/client')

    const html = await renderVuePress({
      clientConfigs: [clientConfig],
      page: { lang: 'zh-CN', path: '/zh/' },
      rootComponent: SearchBoxHost,
      site,
    })

    expect(html).toContain('自定义搜索')
    expect(html).not.toContain('>Search<')
  })

  it('should boot the SDK with the resolved options when the placeholder is clicked', async () => {
    await setup()
    resetState()

    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    try {
      expect(
        wrapper.find('#docsearch-container').attributes('style'),
      ).toContain('display: none')

      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          apiKey: 'API_KEY',
          appId: 'APP_ID',
          container: '#docsearch-container',
          indices: [
            {
              name: 'docs',
              searchParameters: { facetFilters: 'lang:en-US' },
            },
          ],
        }),
      )
      expect(openMock).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('should open the modal when the placeholder is clicked and hotkeys are disabled', async () => {
    await setup()
    resetState()

    defineDocSearchConfig({
      keyboardShortcuts: { '/': false, 'Ctrl/Cmd+K': false },
    })

    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    try {
      window.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'k',
          ctrlKey: true,
          metaKey: true,
        }),
      )
      await flushPromises()

      expect(docsearchMock).not.toHaveBeenCalled()

      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(1)
      expect(openMock).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('should allow retrying after initialization fails', async () => {
    await setup()
    resetState()

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    docsearchMock.mockImplementationOnce(() => {
      throw new Error('initialization failed')
    })

    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    try {
      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(1)
      expect(openMock).not.toHaveBeenCalled()
      expect(wrapper.find('.docsearch-placeholder').exists()).toBe(true)
      expect(
        wrapper.find('#docsearch-container').attributes('style'),
      ).toContain('display: none')

      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(2)
      expect(openMock).toHaveBeenCalledTimes(1)
      expect(wrapper.find('.docsearch-placeholder').exists()).toBe(false)
      expect(
        wrapper.find('#docsearch-container').attributes('style'),
      ).toContain('display: block')
    } finally {
      wrapper.unmount()
      consoleError.mockRestore()
    }
  })

  it('should reset state and allow retrying when opening fails', async () => {
    await setup()
    resetState()

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    openMock.mockImplementationOnce(() => {
      throw new Error('open failed')
    })

    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    try {
      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(1)
      expect(openMock).toHaveBeenCalledTimes(1)
      expect(destroyMock).toHaveBeenCalledTimes(1)
      expect(wrapper.find('.docsearch-placeholder').exists()).toBe(true)

      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(2)
      expect(openMock).toHaveBeenCalledTimes(2)
      expect(wrapper.find('.docsearch-placeholder').exists()).toBe(false)
      expect(
        wrapper.find('#docsearch-container').attributes('style'),
      ).toContain('display: block')
    } finally {
      wrapper.unmount()
      consoleError.mockRestore()
    }
  })

  it('should destroy the instance and stop reinitializing after unmount', async () => {
    await setup()
    resetState()

    const client = await createTestClient({
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      routes: {
        '/zh/': { pageData: { lang: 'zh-CN', path: '/zh/' } },
      },
      site,
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      await wrapper.find('.docsearch-placeholder').trigger('click')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(1)
      expect(openMock).toHaveBeenCalledTimes(1)

      // A locale change reinitializes the SDK while the component is mounted
      await client.router.push('/zh/')
      await flushPromises()

      expect(docsearchMock).toHaveBeenCalledTimes(2)
      expect(destroyMock).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
    }

    // The current instance is destroyed and the watcher is stopped
    expect(destroyMock).toHaveBeenCalledTimes(2)

    await client.router.push('/')
    await flushPromises()

    expect(docsearchMock).toHaveBeenCalledTimes(2)
  })

  it('should preconnect to Algolia on mount', async () => {
    await setup()
    resetState()

    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    try {
      await vi.waitFor(() => {
        expect(
          document.head.querySelector('#algolia-preconnect'),
        ).not.toBeNull()
      })

      expect(
        document.head
          .querySelector('#algolia-preconnect')
          ?.getAttribute('href'),
      ).toBe('https://APP_ID-dsn.algolia.net')
    } finally {
      wrapper.unmount()
    }
  })

  it('should let the client override the search button text', async () => {
    await setup()
    resetState()

    const { renderVuePress } = await import('@vuepress/test-utils/client')

    defineDocSearchConfig({
      translations: { button: { buttonText: 'Client Search' } },
    })

    const html = await renderVuePress({
      clientConfigs: [clientConfig],
      page: { lang: 'en-US', path: '/' },
      rootComponent: SearchBoxHost,
      site,
    })

    expect(html).toContain('Client Search')
  })
})
