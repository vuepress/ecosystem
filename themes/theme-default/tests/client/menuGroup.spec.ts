// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPMenu from '../../src/client/components/VPMenu.vue'
import VPNavMenuGroup from '../../src/client/components/VPNavMenuGroup.vue'
import type { NavItem, NavItemWithChildren } from '../../src/shared/index.js'

const group = (): NavItemWithChildren => ({
  text: 'Group <strong>bold</strong>',
  icon: 'vpi-home',
  items: [{ text: 'Nested link', link: '/nested.html' }],
})

const mountComponent = async (
  rootComponent: Component,
): Promise<Awaited<ReturnType<typeof mountVuePress>>> =>
  mountVuePress({ page: { path: '/', title: 'Home' }, rootComponent })

describe('navigation menu group', () => {
  it('should render the icon and the HTML text of a group in the menu panel', async () => {
    const items: NavItem[] = [group()]
    const wrapper = await mountComponent(
      defineComponent({
        name: 'MenuFixture',
        setup: () => (): ReturnType<typeof h> =>
          h(VPMenu as Component, { items }),
      }),
    )

    try {
      const title = wrapper.find('.vp-menu-group > .title')

      expect(title.find('.vp-theme-icon.vpi-home').exists()).toBe(true)
      expect(title.find('strong').exists()).toBe(true)
    } finally {
      wrapper.unmount()
    }
  })

  it('should render the icon and the HTML text of a nested group in the nav screen', async () => {
    const wrapper = await mountComponent(
      defineComponent({
        name: 'ScreenFixture',
        setup: () => (): ReturnType<typeof h> =>
          h(VPNavMenuGroup as Component, {
            item: { text: 'Outer', items: [group()] },
            screen: true,
          }),
      }),
    )

    try {
      const title = wrapper.find(
        '.vp-nav-screen-menu-group > ul.items > .vp-menu-group > .title',
      )

      expect(title.find('.vp-theme-icon.vpi-home').exists()).toBe(true)
      expect(title.find('strong').exists()).toBe(true)
    } finally {
      wrapper.unmount()
    }
  })
})
