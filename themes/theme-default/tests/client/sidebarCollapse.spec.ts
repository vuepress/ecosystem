// @vitest-environment happy-dom

import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPSidebarItem from '../../src/client/components/VPSidebarItem.vue'
import type { SidebarItem } from '../../src/shared/index.js'

/**
 * Render a sidebar item for the given route and parse the markup
 *
 * @param item - Sidebar item to render / 要渲染的侧边栏条目
 * @param path - Current route path / 当前路由路径
 * @returns The parsed container / 解析后的容器
 */
const renderSidebarItem = async (
  item: SidebarItem,
  path: string,
): Promise<HTMLElement> => {
  const html = await renderVuePress({
    page: { path, title: 'Guide' },
    routes: { [path]: {} },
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

const collapsibleGroup = (childLink: string): SidebarItem => ({
  text: 'Group',
  collapsible: true,
  items: [{ link: childLink, text: 'Child' }],
})

describe('sidebar item collapse state', () => {
  it('should render the collapsed state of an active group expanded in ssr', async () => {
    const container = await renderSidebarItem(
      collapsibleGroup('/guide/child.html'),
      '/guide/child.html',
    )
    const group = container.querySelector('.vp-sidebar-item')!

    // the server renders the group that contains the current page expanded,
    // otherwise the first paint hides the link of the current page and the
    // client expands it after the hydration
    expect(group.classList).toContain('has-active')
    expect(group.classList).not.toContain('collapsed')
    expect(
      container.querySelector('button.caret')?.getAttribute('aria-expanded'),
    ).toBe('true')
  })

  it('should render a group without the current page collapsed', async () => {
    const container = await renderSidebarItem(
      collapsibleGroup('/guide/child.html'),
      '/guide/other.html',
    )
    const group = container.querySelector('.vp-sidebar-item')!

    expect(group.classList).not.toContain('has-active')
    expect(group.classList).toContain('collapsed')
    expect(
      container.querySelector('button.caret')?.getAttribute('aria-expanded'),
    ).toBe('false')
  })
})
