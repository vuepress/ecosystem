import type { VueWrapper } from '@vue/test-utils'
// @vitest-environment happy-dom
import type { TestClient } from '@vuepress/test-utils/client'
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import VPSidebarItems from '../../src/client/components/VPSidebarItems.vue'
import themeClassicClientConfig from '../../src/client/config.js'
import type { SidebarItem } from '../../src/client/typings.js'

/** The sidebar items are rendered in the sidebar container of the theme */
const Sidebar = defineComponent({
  name: 'TestSidebar',
  setup: (): (() => VNode) => () =>
    h('div', { class: 'vp-sidebar' }, [h(VPSidebarItems)]),
})

/** The mocked `scrollIntoView` of the sidebar items */
const scrollIntoView = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>()

interface Geometry {
  /** The top of the active sidebar item / 激活侧边栏条目的顶部 */
  itemTop: number
  /** The height of the active sidebar item / 激活侧边栏条目的高度 */
  itemHeight: number
}

/**
 * Mock the geometry of the sidebar and the active sidebar item
 *
 * The sidebar is placed at the top of the viewport, so that a positive item top
 * means the item overflows the bottom edge and a negative one means it
 * overflows the top edge.
 *
 * @param geometry - The mocked geometry / 模拟的几何信息
 * @returns A function to restore the mocks / 恢复 mock 的函数
 */
const stubGeometry = ({ itemTop, itemHeight }: Geometry): (() => void) => {
  const originalScrollIntoView = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'scrollIntoView',
  )

  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: scrollIntoView,
  })

  const rectSpy = vi
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function rectSpy(this: Element): DOMRect {
      const isSidebar = this.classList.contains('vp-sidebar')

      return {
        top: isSidebar ? 0 : itemTop,
        height: isSidebar ? 100 : itemHeight,
      } as DOMRect
    })

  return () => {
    scrollIntoView.mockClear()
    rectSpy.mockRestore()

    if (originalScrollIntoView) {
      Object.defineProperty(
        Element.prototype,
        'scrollIntoView',
        originalScrollIntoView,
      )
    } else {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    }
  }
}

/**
 * Mount a test client of the theme with the given sidebar items
 *
 * @param sidebarItems - The sidebar items / 侧边栏条目
 * @returns The test client and the mounted wrapper / 测试客户端与挂载后的 wrapper
 */
const mountSidebar = async (
  sidebarItems: SidebarItem[],
): Promise<{ client: TestClient; wrapper: VueWrapper }> => {
  document.body.innerHTML = ''

  const client = await createTestClient({
    clientConfigs: [themeDataClientConfig, themeClassicClientConfig],
    page: { path: '/guide/', title: 'Guide' },
    rootComponent: Sidebar,
    site: { title: 'Site' },
    themeData: { locales: { '/': { sidebar: sidebarItems } } },
  })
  const wrapper = await client.mount({ attachTo: document.body })

  return { client, wrapper }
}

describe('vPSidebarItems', () => {
  it('should scroll down when the active item overflows the bottom edge', async () => {
    const restoreGeometry = stubGeometry({ itemHeight: 20, itemTop: 200 })
    const { client, wrapper } = await mountSidebar([
      { text: 'Foo', link: '/guide/#foo' },
    ])

    try {
      expect(
        wrapper.find('a.vp-sidebar-item.auto-link').attributes('href'),
      ).toBe('/guide/#foo')

      await client.router.push({ path: '/guide/', hash: '#foo' })
      await nextTick()

      expect(scrollIntoView).toHaveBeenCalledWith(false)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      restoreGeometry()
    }
  })

  it('should scroll up when the active item overflows the top edge', async () => {
    const restoreGeometry = stubGeometry({ itemHeight: 20, itemTop: -50 })
    const { client, wrapper } = await mountSidebar([
      { text: 'Foo', link: '/guide/#foo' },
    ])

    try {
      await client.router.push({ path: '/guide/', hash: '#foo' })
      await nextTick()

      expect(scrollIntoView).toHaveBeenCalledWith(true)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      restoreGeometry()
    }
  })

  it('should not scroll when the active item is visible', async () => {
    const restoreGeometry = stubGeometry({ itemHeight: 20, itemTop: 20 })
    const { client, wrapper } = await mountSidebar([
      { text: 'Foo', link: '/guide/#foo' },
    ])

    try {
      await client.router.push({ path: '/guide/', hash: '#foo' })
      await nextTick()

      expect(scrollIntoView).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      restoreGeometry()
    }
  })

  it('should find the link that contains characters special in CSS', async () => {
    const restoreGeometry = stubGeometry({ itemHeight: 20, itemTop: 200 })
    const { client, wrapper } = await mountSidebar([
      { text: 'Foo', link: '/guide/#a"b' },
    ])

    try {
      expect(
        wrapper.find('a.vp-sidebar-item.auto-link').attributes('href'),
      ).toBe('/guide/#a"b')

      await client.router.push({ path: '/guide/', hash: '#a"b' })
      await nextTick()

      expect(scrollIntoView).toHaveBeenCalledWith(false)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      restoreGeometry()
    }
  })

  it('should find the link that contains a percent character', async () => {
    const restoreGeometry = stubGeometry({ itemHeight: 20, itemTop: 200 })
    const { client, wrapper } = await mountSidebar([
      { text: 'Foo', link: '/guide/#100%' },
    ])

    try {
      expect(
        wrapper.find('a.vp-sidebar-item.auto-link').attributes('href'),
      ).toBe('/guide/#100%')

      await client.router.push({ path: '/guide/', hash: '#100%' })
      await nextTick()

      expect(scrollIntoView).toHaveBeenCalledWith(false)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      restoreGeometry()
    }
  })
})
