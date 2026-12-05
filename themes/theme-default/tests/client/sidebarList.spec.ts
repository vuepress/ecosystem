// @vitest-environment happy-dom

import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPSidebarItem from '../../src/client/components/VPSidebarItem.vue'
import type { SidebarItem } from '../../src/shared/index.js'

/**
 * Render a sidebar item and parse the markup into a container
 *
 * @param item - Sidebar item to render / 要渲染的侧边栏条目
 * @returns The parsed container / 解析后的容器
 */
const renderSidebarItem = async (item: SidebarItem): Promise<HTMLElement> => {
  const html = await renderVuePress({
    page: { path: '/guide/', title: 'Guide' },
    routes: { '/guide/': {} },
    rootComponent: defineComponent({
      name: 'SidebarItemFixture',
      setup: () => (): ReturnType<typeof h> =>
        h(VPSidebarItem as Component, { depth: 0, item }),
    }),
  })
  const container = document.createElement('div')

  container.innerHTML = html

  return container
}

/**
 * Build a sidebar chain with groups nested to the given depth
 *
 * @param depth - Depth of the current level / 当前层级的深度
 * @returns The sidebar item of the level / 该层级的侧边栏条目
 */
const buildChain = (depth: number): SidebarItem => ({
  link: depth === 0 ? '/guide/' : `/guide/level-${depth}.html`,
  text: `Level ${depth}`,
  ...(depth < 6 ? { items: [buildChain(depth + 1)] } : {}),
})

describe('sidebar item list semantics', () => {
  it('should render every nested item in its own list item', async () => {
    const container = await renderSidebarItem({
      text: 'Group',
      items: [
        { link: '/guide/a.html', text: 'A' },
        { link: '/guide/b.html', text: 'B' },
        { link: '/guide/c.html', text: 'C' },
      ],
    })
    const listItems = [...container.querySelectorAll('ul.items > li')]

    // a screen reader counts the list items of the list, so every child has
    // to be an item of its own instead of sharing one
    expect(listItems).toHaveLength(3)
    expect(
      listItems.every((li) =>
        li.firstElementChild?.classList.contains('vp-sidebar-item'),
      ),
    ).toBe(true)
  })

  it('should not render an empty list below the maximum depth', async () => {
    const container = await renderSidebarItem(buildChain(0))
    const lists = [...container.querySelectorAll('ul.items')]

    // every list has at least one item, and the level below the maximum depth
    // is not rendered at all
    expect(lists.length).toBeGreaterThan(0)
    expect(lists.filter((list) => list.children.length === 0)).toHaveLength(0)
    expect(container.textContent).toContain('Level 5')
    expect(container.textContent).not.toContain('Level 6')
  })
})
