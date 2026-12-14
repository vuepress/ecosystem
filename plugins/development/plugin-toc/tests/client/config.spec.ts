// @vitest-environment happy-dom
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick, ref, resolveComponent } from 'vue'
import type { ClientConfig, PageHeader } from 'vuepress/client'
import { Content } from 'vuepress/client'

import type { TocPluginOptions } from '../../src/node/index.js'
import { tocPlugin } from '../../src/node/index.js'

const headers: PageHeader[] = [
  {
    children: [],
    level: 2,
    link: '#first',
    slug: 'first',
    title: 'First',
  },
]

const pluginOptions: TocPluginOptions = {
  componentName: 'MyToc',
  headersOptions: { levels: [2, 2] },
  renderOptions: { itemClass: 'default-item', linkClass: 'default-link' },
}

interface RegisteredTocClient {
  cleanup: () => void
  clientConfig: ClientConfig
}

/**
 * Create the TOC client config registered with the plugin options
 *
 * The client config and the tests must share the same module instances, so the
 * module registry is not reset, and the defines are stubbed before the config
 * is imported.
 *
 * 创建使用插件选项注册的 TOC 客户端配置
 *
 * 客户端配置与测试必须共享相同的模块实例，因此不重置模块注册表，并在导入配置前伪造 define。
 *
 * @returns The client config and its cleanup / 客户端配置及其清理函数
 */
const createRegisteredTocClient = async (): Promise<RegisteredTocClient> => {
  const app = await createTestApp({ plugins: [tocPlugin(pluginOptions)] })

  const defines = await collectClientDefines(app)
  const restore = stubClientDefines(defines)

  return {
    cleanup: (): void => {
      restore()
      app.cleanup()
    },
    clientConfig: (await import('../../src/client/config.js')).default,
  }
}

const createTocProbe = (
  props: Record<string, unknown>,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'TocProbe',
    setup: (): (() => VNode) => () => h(resolveComponent('MyToc'), props),
  })

describe('toc registered component', () => {
  it('should apply kebab-case render options passed to the component', async () => {
    const { cleanup, clientConfig } = await createRegisteredTocClient()

    try {
      const html = await renderVuePress({
        clientConfigs: [clientConfig],
        page: { path: '/guide/', title: 'Guide' },
        rootComponent: createTocProbe({
          headers,
          'render-options': { linkClass: 'user-link' },
        }),
      })

      expect(html).toContain('user-link')
      expect(html).not.toContain('default-link')
      // the options that are not passed by the user keep their default value
      expect(html).toContain('default-item')
    } finally {
      cleanup()
    }
  })

  it('should forward attributes to the toc container', async () => {
    const { cleanup, clientConfig } = await createRegisteredTocClient()

    try {
      const html = await renderVuePress({
        clientConfigs: [clientConfig],
        page: { path: '/guide/', title: 'Guide' },
        rootComponent: createTocProbe({
          headers,
          class: 'user-toc',
        }),
      })

      expect(html).toMatch(/<nav class="[^"]*user-toc/u)
    } finally {
      cleanup()
    }
  })

  it('should apply kebab-case headers options passed to the component', async () => {
    const { cleanup, clientConfig } = await createRegisteredTocClient()

    try {
      const wrapper = await mountVuePress({
        clientConfigs: [clientConfig],
        content: defineComponent({
          name: 'VuepressTestContentBody',
          setup: () => (): VNode =>
            h('div', { 'vp-content': '' }, [
              h('h2', { id: 'second' }, 'Second level'),
              h('h3', { id: 'third' }, 'Third level'),
            ]),
        }),
        page: { path: '/guide/', title: 'Guide' },
        // the page headers are extracted from the document
        attachTo: document.body,
        rootComponent: defineComponent({
          name: 'VuepressTestRootBody',
          setup: () => (): VNode =>
            h('div', [
              h(Content),
              h(resolveComponent('MyToc'), {
                'headers-options': { levels: [3, 3] },
              }),
            ]),
        }),
      })

      try {
        // the content is mounted before the headers are extracted
        await nextTick()

        const toc = wrapper.find('nav.vp-toc')

        expect(toc.text()).toContain('Third level')
        expect(toc.text()).not.toContain('Second level')
      } finally {
        wrapper.unmount()
      }
    } finally {
      cleanup()
    }
  })

  it('should switch between the given headers and the page headers', async () => {
    const { cleanup, clientConfig } = await createRegisteredTocClient()

    try {
      const headersRef = ref<PageHeader[] | undefined>(headers)
      const Probe = defineComponent({
        name: 'TocProbe',
        setup: () => (): VNode =>
          h('div', [
            h(Content),
            h(resolveComponent('MyToc'), { headers: headersRef.value }),
          ]),
      })

      const wrapper = await mountVuePress({
        clientConfigs: [clientConfig],
        content: defineComponent({
          name: 'VuepressTestContentBody',
          setup: () => (): VNode =>
            h('div', { 'vp-content': '' }, [
              h('h2', { id: 'second' }, 'Second level'),
            ]),
        }),
        page: { path: '/guide/', title: 'Guide' },
        attachTo: document.body,
        rootComponent: Probe,
      })

      try {
        await nextTick()

        expect(wrapper.find('nav.vp-toc').text()).toContain('First')

        // when the prop is removed, the headers of the current page are used
        headersRef.value = undefined
        await nextTick()

        const pageToc = wrapper.find('nav.vp-toc')

        expect(pageToc.text()).toContain('Second level')
        expect(pageToc.text()).not.toContain('First')

        // and the given headers are used again when the prop is passed back
        headersRef.value = headers
        await nextTick()

        const customToc = wrapper.find('nav.vp-toc')

        expect(customToc.text()).toContain('First')
        expect(customToc.text()).not.toContain('Second level')
      } finally {
        wrapper.unmount()
      }
    } finally {
      cleanup()
    }
  })

  it('should keep the merged options stable when the parent re-renders', async () => {
    const { cleanup, clientConfig } = await createRegisteredTocClient()

    try {
      const headersOptions = { levels: [2, 2] }
      const renderOptions = { linkClass: 'user-link' }
      const count = ref(0)
      const Probe = defineComponent({
        name: 'TocProbe',
        setup: (): (() => VNode) => () =>
          h(resolveComponent('MyToc'), {
            headers,
            'headers-options': headersOptions,
            'render-options': renderOptions,
            'data-count': count.value,
          }),
      })

      const wrapper = await mountVuePress({
        clientConfigs: [clientConfig],
        page: { path: '/guide/', title: 'Guide' },
        rootComponent: Probe,
      })

      try {
        const receivedProp = (name: string): unknown =>
          wrapper.findComponent({ name: 'Toc' }).props(name)

        const before = {
          headersOptions: receivedProp('headersOptions'),
          renderOptions: receivedProp('renderOptions'),
        }

        count.value += 1
        await nextTick()

        expect(receivedProp('headersOptions')).toBe(before.headersOptions)
        expect(receivedProp('renderOptions')).toBe(before.renderOptions)
      } finally {
        wrapper.unmount()
      }
    } finally {
      cleanup()
    }
  })
})
