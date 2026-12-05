// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'

import VPSidebar from '../../src/client/components/VPSidebar.vue'
import { registerWatchers } from '../../src/client/composables/index.js'
import { createClientConfigs } from './utils.js'

const mountSidebar = async (): Promise<{
  open: Ref<boolean>
  wrapper: Awaited<ReturnType<typeof mountVuePress>>
}> => {
  const open = ref(false)

  const wrapper = await mountVuePress({
    attachTo: document.body,
    clientConfigs: await createClientConfigs(),
    content: '<p>Sidebar</p>',
    page: { path: '/guide/', title: 'Guide' },
    themeData: {
      sidebar: {
        '/guide/': [
          {
            text: 'Guide',
            items: [{ text: 'Intro', link: '/guide/intro.html' }],
          },
        ],
      },
    },
    rootComponent: defineComponent({
      setup() {
        registerWatchers({ closeSidebar: (): void => {} })

        return (): VNode => h(VPSidebar as Component, { open: open.value })
      },
    }),
  })

  return { open, wrapper }
}

describe('mobile sidebar navigation focus', () => {
  it('should focus the navigation landmark instead of the sidebar wrapper when it opens', async () => {
    const { open, wrapper } = await mountSidebar()

    try {
      const nav = wrapper.find('nav#vp-sidebar-nav')

      expect(nav.exists()).toBe(true)
      expect(nav.attributes('tabindex')).toBe('-1')
      expect(document.activeElement).not.toBe(nav.element)

      open.value = true
      await nextTick()
      await nextTick()

      // the sidebar wrapper of the server markup is an `<aside>` without a
      // tabindex, focusing it is a no-op
      expect(
        wrapper.find('aside.vp-sidebar').element.getAttribute('tabindex'),
      ).toBeNull()
      expect(document.activeElement).toBe(nav.element)
    } finally {
      wrapper.unmount()
    }
  })
})
