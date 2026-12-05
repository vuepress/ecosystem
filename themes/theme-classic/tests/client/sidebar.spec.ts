// @vitest-environment happy-dom
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import VPSidebarItem from '../../src/client/components/VPSidebarItem.vue'
import VPSidebarItems from '../../src/client/components/VPSidebarItems.vue'
import { useSidebarItems } from '../../src/client/composables/useSidebarItems.js'
import themeClassicClientConfig from '../../src/client/config.js'
import type { SidebarItem } from '../../src/client/typings.js'

// the structure data is generated at build time and read by the client of the
// helper, it is replaced with a fixture so that the resolution of the theme can
// be tested
const { structureData } = vi.hoisted(
  (): {
    structureData: Record<string, SidebarItem[]>
  } => ({
    structureData: {
      '/': [
        { text: 'Home', link: '/', icon: 'home-icon' },
        {
          text: 'Guide',
          link: '/guide/',
          icon: 'guide-icon',
          children: [{ text: 'A', link: '/guide/a.html' }],
        },
      ],
      '/guide/': [
        { text: 'A', link: '/guide/a.html' },
        { text: 'B', link: '/guide/b.html' },
      ],
      '/expanded/': [
        {
          text: 'Collapsed',
          collapsible: true,
          children: [
            { text: 'Collapsed Child', link: '/expanded/collapsed.html' },
          ],
        },
        {
          text: 'Expanded',
          collapsible: true,
          expanded: true,
          children: [
            { text: 'Expanded Child', link: '/expanded/expanded.html' },
          ],
        },
      ],
    },
  }),
)

// the structure sidebar is generated from the file structure at build time
vi.mock(import('@vuepress/theme-helper/client/sidebar'), () => ({
  getSidebarStructure: <Item>(scope: string): Item[] =>
    (structureData[scope] ?? []) as unknown as Item[],
}))
/**
 * The client configs that a default theme site applies
 *
 * They provide the theme locale data and run `setupSidebarItems()`, which is
 * required to resolve the sidebar items.
 */
const clientConfigs = [themeDataClientConfig, themeClassicClientConfig]

/**
 * Serialize the resolved sidebar items into readable lines
 *
 * Groups are written as a line with their children indented below them, so that
 * the nesting and the resolved links can be asserted in one string.
 *
 * @param items - The sidebar items to serialize / 要序列化的侧边栏项
 * @param depth - The current nesting depth / 当前嵌套层级
 * @returns The serialized lines / 序列化后的行
 */
const serializeSidebar = (items: SidebarItem[], depth = 0): string =>
  items
    .map((item) => {
      const line = `${'  '.repeat(depth)}${item.text}${
        item.link ? ` | ${item.link}` : ''
      }`
      const children =
        'children' in item ? serializeSidebar(item.children, depth + 1) : ''

      return children ? `${line}\n${children}` : line
    })
    .join('\n')

const SidebarTree = defineComponent({
  name: 'TestSidebarTree',
  setup(): () => VNode {
    const sidebarItems = useSidebarItems()

    return () => h('pre', serializeSidebar(sidebarItems.value))
  },
})

/**
 * Serialize the raw sidebar items, so that the fields other than the text and
 * the link can be asserted.
 */
const SidebarData = defineComponent({
  name: 'TestSidebarData',
  setup(): () => VNode {
    const sidebarItems = useSidebarItems()

    return () => h('pre', JSON.stringify(sidebarItems.value))
  },
})

/**
 * Render the whole sidebar items of the theme
 *
 * It is mounted with `mountVuePress()` in behavior tests, where the expanded
 * state of the structure groups is reflected in the DOM.
 */
const SidebarItems = defineComponent({
  name: 'TestSidebarItems',
  setup(): () => VNode {
    return () => h(VPSidebarItems)
  },
})

describe(useSidebarItems, () => {
  it('should resolve the prefix and the nested children of an array config', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/foo/baz.html', title: 'Baz' },
      site: { title: 'My Site' },
      themeData: {
        locales: {
          '/': {
            sidebar: [
              { text: 'Foo', prefix: '/foo/', children: ['bar.md', '/ray.md'] },
              '/bar/README.md',
            ],
          },
        },
      },
    })

    // `prefix` is prepended to the relative children, while an absolute child
    // that starts with `/` is kept as it is
    expect(html).toContain(
      [
        'Foo',
        '  /foo/bar.html | /foo/bar.html',
        '  /ray.html | /ray.html',
        '/bar/ | /bar/',
      ].join('\n'),
    )
  })

  it('should match the longest path prefix of an object config', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/guide/nested/page.html', title: 'Page' },
      site: { title: 'My Site' },
      themeData: {
        locales: {
          '/': {
            sidebar: {
              '/guide/': [{ text: 'Guide', children: ['intro.md'] }],
              '/guide/nested/': [
                { text: 'Nested Guide', children: ['deep.md'] },
              ],
              '/reference/': 'heading',
            },
          },
        },
      },
    })

    // `/guide/nested/page.html` matches both `/guide/` and `/guide/nested/`,
    // and the longer prefix wins
    expect(html).toContain(
      'Nested Guide\n  /guide/nested/deep.html | /guide/nested/deep.html',
    )
    expect(html).not.toContain('intro.md')
  })

  it('should generate the items from the page title when the config is `heading`', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/reference/cli.html', title: 'CLI' },
      site: { title: 'My Site' },
      themeData: {
        locales: { '/': { sidebar: { '/reference/': 'heading' } } },
      },
    })

    expect(html).toContain('<pre>CLI</pre>')
  })

  it('should resolve an empty config when the sidebar is disabled', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/guide/', title: 'Guide' },
      site: { title: 'My Site' },
      themeData: { locales: { '/': { sidebar: false } } },
    })

    expect(html).toContain('<pre></pre>')
  })
})

/**
 * Wrap a sidebar item in a root component
 *
 * The item is passed as a prop, which the test client can only do through a
 * wrapper component.
 *
 * @param item - The sidebar item to render / 要渲染的侧边栏项
 * @returns The wrapper component / 包装组件
 */
const createItemWrapper = (item: SidebarItem): Component =>
  defineComponent({
    name: 'TestSidebarItemWrapper',
    setup(): () => VNode {
      return () => h(VPSidebarItem, { item })
    },
  })

describe('sidebar item', () => {
  it('should mark the item of the current page as active and expand it', async () => {
    const item: SidebarItem = {
      text: 'Foo',
      link: '/foo/',
      collapsible: true,
      children: [{ text: 'Bar', link: '/foo/bar.html' }],
    }

    const wrapper = await mountVuePress({
      rootComponent: createItemWrapper(item),
      page: { path: '/foo/', title: 'Foo' },
      site: { title: 'My Site' },
      // the element must be attached to the document for `isVisible()` to
      // read the computed style of `v-show`
      attachTo: document.body,
    })

    expect(wrapper.find('a.vp-sidebar-item').classes()).toContain('active')
    expect(wrapper.find('ul.vp-sidebar-children').isVisible()).toBe(true)
  })

  it('should toggle a collapsible group on click', async () => {
    const item: SidebarItem = {
      text: 'Foo',
      collapsible: true,
      children: [{ text: 'Bar', link: '/foo/bar.html' }],
    }

    const wrapper = await mountVuePress({
      rootComponent: createItemWrapper(item),
      page: { path: '/other/', title: 'Other' },
      site: { title: 'My Site' },
      attachTo: document.body,
    })

    const toggle = wrapper.get('button.vp-sidebar-item')
    const children = wrapper.find('ul.vp-sidebar-children')

    expect(toggle.attributes('type')).toBe('button')
    expect(children.isVisible()).toBe(false)
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await toggle.trigger('click')

    expect(children.isVisible()).toBe(true)
    expect(toggle.attributes('aria-expanded')).toBe('true')
  })

  it('should not make a static item focusable', async () => {
    const item: SidebarItem = {
      text: 'Foo',
      children: [{ text: 'Bar', link: '/foo/bar.html' }],
    }

    const wrapper = await mountVuePress({
      rootComponent: createItemWrapper(item),
      page: { path: '/other/', title: 'Other' },
      site: { title: 'My Site' },
    })

    const label = wrapper.get('p.vp-sidebar-item')

    expect(label.text()).toBe('Foo')
    expect(label.attributes('tabindex')).toBeUndefined()
  })
})

describe('structure sidebar', () => {
  it('should resolve the sidebar from the file structure', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/', title: 'Home' },
      site: { title: 'My Site' },
      themeData: { locales: { '/': { sidebar: 'structure' } } },
    })

    expect(html).toContain(
      ['Home | /', 'Guide | /guide/', '  A | /guide/a.html'].join('\n'),
    )
  })

  it('should keep the icons of the structure items', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarData,
      page: { path: '/', title: 'Home' },
      site: { title: 'My Site' },
      themeData: { locales: { '/': { sidebar: 'structure' } } },
    })

    expect(html).toContain('&quot;icon&quot;:&quot;home-icon&quot;')
    expect(html).toContain('&quot;icon&quot;:&quot;guide-icon&quot;')
  })

  it('should resolve a `structure` sidebar of a path', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/guide/a.html', title: 'A' },
      site: { title: 'My Site' },
      themeData: {
        locales: { '/': { sidebar: { '/guide/': 'structure' } } },
      },
    })

    expect(html).toContain(
      ['A | /guide/a.html', 'B | /guide/b.html'].join('\n'),
    )
  })

  it('should keep the expanded state of a structure group', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarData,
      page: { path: '/expanded/child.html', title: 'Child' },
      site: { title: 'My Site' },
      themeData: {
        locales: { '/': { sidebar: { '/expanded/': 'structure' } } },
      },
    })

    // the expanded field of the structure group must survive the conversion to
    // the sidebar items of the theme
    expect(html).toContain('&quot;expanded&quot;:true')
  })

  it('should render a structure group expanded by default', async () => {
    const wrapper = await mountVuePress({
      clientConfigs,
      rootComponent: SidebarItems,
      page: { path: '/expanded/child.html', title: 'Child' },
      site: { title: 'My Site' },
      themeData: {
        locales: { '/': { sidebar: { '/expanded/': 'structure' } } },
      },
      // the element must be attached to the document for `isVisible()` to
      // read the computed style of `v-show`
      attachTo: document.body,
    })

    const toggles = wrapper.findAll('button.vp-sidebar-item')
    const children = wrapper.findAll('ul.vp-sidebar-children')

    // the group without `expanded` stays collapsed, the other one is expanded
    expect(toggles[0].attributes('aria-expanded')).toBe('false')
    expect(children[0].isVisible()).toBe(false)
    expect(toggles[1].attributes('aria-expanded')).toBe('true')
    expect(children[1].isVisible()).toBe(true)
  })

  it('should resolve the structure items of a nested group', async () => {
    const html = await renderVuePress({
      clientConfigs,
      rootComponent: SidebarTree,
      page: { path: '/guide/a.html', title: 'A' },
      site: { title: 'My Site' },
      themeData: {
        locales: {
          '/': {
            sidebar: [
              { text: 'Docs', prefix: '/guide/', children: 'structure' },
            ],
          },
        },
      },
    })

    expect(html).toContain(
      ['Docs', '  A | /guide/a.html', '  B | /guide/b.html'].join('\n'),
    )
  })
})
