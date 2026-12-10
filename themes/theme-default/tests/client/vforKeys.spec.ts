// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, Fragment, h } from 'vue'

import VPDocOutlineItem from '../../src/client/components/VPDocOutlineItem.vue'
import VPSidebarGroup from '../../src/client/components/VPSidebarGroup.vue'
import type { OutlineItem, SidebarItem } from '../../src/shared/index.js'
import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

/**
 * Read the keys of the children rendered by the root fragment of a component
 *
 * @param wrapper - The mounted test client / 已挂载的测试客户端
 * @param component - The component to read / 要读取的组件
 * @returns The keys of the rendered children / 渲染出的子节点 key
 */
const readChildKeys = (
  wrapper: Awaited<ReturnType<typeof mountVuePress>>,
  component: Component,
): (PropertyKey | null)[] => {
  const instance = wrapper.findComponent(component).vm as unknown as {
    $: { subTree: VNode }
  }
  const flatten = (vnodes: VNode[]): VNode[] =>
    vnodes.flatMap((vnode) =>
      vnode.type === Fragment && Array.isArray(vnode.children)
        ? flatten(vnode.children as VNode[])
        : [vnode],
    )

  const { subTree } = instance.$
  const children = Array.isArray(subTree.children)
    ? flatten(subTree.children as VNode[])
    : []

  return children.map((child) => child.key)
}

describe('sidebar groups', () => {
  it('should key the anonymous groups uniquely', async () => {
    const items: SidebarItem[] = [
      { items: [{ link: '/guide/a.html', text: 'A' }] },
      { items: [{ link: '/guide/b.html', text: 'B' }], text: 'Group' },
      { items: [{ link: '/guide/c.html', text: 'C' }] },
    ]
    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: await createClientConfigs(),
      content: '<p>Sidebar</p>',
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: defineComponent({
        setup: () => (): VNode =>
          h(VPSidebarGroup as Component, { items, key: 'group' }),
      }),
    })

    try {
      const keys = readChildKeys(wrapper, VPSidebarGroup as Component)

      // the anonymous groups have no text, so they must not be left unkeyed,
      // otherwise Vue cannot tell them apart when the sidebar is updated
      expect(keys).toHaveLength(3)
      expect(keys.every((key) => key != null)).toBe(true)
      expect(new Set(keys).size).toBe(keys.length)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('doc outline', () => {
  it('should key every header by its link', async () => {
    const headers: OutlineItem[] = [
      {
        children: [],
        element: document.createElement('h2'),
        level: 2,
        link: '#section',
        title: 'Section',
      },
      {
        children: [],
        element: document.createElement('h2'),
        level: 2,
        link: '#other',
        title: 'Other',
      },
    ]
    const wrapper = await mountVuePress({
      attachTo: document.body,
      content: '<h2 id="section">Section</h2>',
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: defineComponent({
        setup: () => (): VNode =>
          h(VPDocOutlineItem as Component, { headers, root: true }),
      }),
    })

    try {
      expect(
        readChildKeys(wrapper, VPDocOutlineItem as Component),
      ).toStrictEqual(['#section', '#other'])
    } finally {
      wrapper.unmount()
    }
  })
})
