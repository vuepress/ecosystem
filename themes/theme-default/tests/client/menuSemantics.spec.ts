// @vitest-environment happy-dom

import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPMenu from '../../src/client/components/VPMenu.vue'
import type { NavItem } from '../../src/shared/index.js'

const CustomItem = defineComponent({
  name: 'CustomMenuItem',
  render: () => h('span', { class: 'custom-menu-item' }, 'Custom item'),
})

const items = [
  { text: 'Link', link: '/link.html' },
  { component: CustomItem, props: {} },
  {
    text: 'Group',
    items: [
      { text: 'Nested link', link: '/nested.html' },
      { component: CustomItem, props: {} },
    ],
  },
] as unknown as NavItem[]

const renderMenu = async (): Promise<HTMLElement> => {
  const html = await renderVuePress({
    page: { path: '/', title: 'Home' },
    rootComponent: defineComponent({
      name: 'MenuFixture',
      setup: () => (): ReturnType<typeof h> =>
        h(VPMenu as Component, { items }),
    }),
  })
  const container = document.createElement('div')

  container.innerHTML = html

  return container
}

describe('menu list semantics', () => {
  it('should render custom menu components as list items', async () => {
    const container = await renderMenu()
    const list = container.querySelector('.vp-menu > ul.items')!

    // a list must only contain list items, the component renders its own
    // markup so it needs a wrapper
    expect([...list.children]).toHaveLength(3)

    for (const child of list.children) expect(child.tagName).toBe('LI')

    expect(container.querySelectorAll('.custom-menu-item')).toHaveLength(2)
  })

  it('should render custom menu components as list items inside a group', async () => {
    const container = await renderMenu()
    const list = container.querySelector('.vp-menu-group > ul')!

    expect([...list.children]).toHaveLength(2)

    for (const child of list.children) expect(child.tagName).toBe('LI')
  })
})
