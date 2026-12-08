// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import { createTestClient } from '@vuepress/test-utils/client'
import type { TestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import VPSidebar from '../../src/client/components/VPSidebar.vue'
import { registerWatchers } from '../../src/client/composables/index.js'
import { createClientConfigs, stubThemeI18n } from './utils.js'

const { resolveSidebarDataSpy } = vi.hoisted(() => ({
  resolveSidebarDataSpy: vi.fn<(items: unknown) => void>(),
}))

// count the resolutions of the sidebar data without changing them
vi.mock(import('../../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    resolveSidebarData: (
      ...args: Parameters<typeof actual.resolveSidebarData>
    ): ReturnType<typeof actual.resolveSidebarData> => {
      resolveSidebarDataSpy(...args)

      return actual.resolveSidebarData(...args)
    },
  }
})

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

const sidebar = {
  '/guide/': [
    {
      text: 'Guide',
      items: [
        { text: 'Intro', link: '/guide/' },
        { text: 'Install', link: '/guide/install.html' },
      ],
    },
  ],
  '/other/': [
    {
      text: 'Guide',
      items: [
        { text: 'Intro', link: '/guide/' },
        { text: 'Other', link: '/other/' },
      ],
    },
  ],
}

const mountSidebar = async (): Promise<{
  client: TestClient
  wrapper: VueWrapper
}> => {
  const client = await createTestClient({
    clientConfigs: await createClientConfigs(),
    page: { path: '/guide/', title: 'Guide' },
    routes: { '/other/': {} },
    themeData: { sidebar },
    rootComponent: defineComponent({
      setup() {
        registerWatchers({ closeSidebar: (): void => {} })

        return (): VNode => h(VPSidebar as Component, { open: false })
      },
    }),
  })

  return { client, wrapper: await client.mount({ attachTo: document.body }) }
}

describe('sidebar navigation update', () => {
  it('should update the sidebar items in place instead of rebuilding them', async () => {
    const { client, wrapper } = await mountSidebar()

    try {
      const sidebarEl = document.querySelector('.vp-sidebar')!
      const group = sidebarEl.querySelector<HTMLElement>('.group')!
      const groupItem = group.querySelector<HTMLElement>(
        '.vp-sidebar-item.level-0',
      )!

      expect(group.textContent).toContain('Install')

      await client.router.push('/other/')
      await nextTick()
      await nextTick()

      // the sidebar data is replaced, the rendered nodes must be patched
      // instead of being destroyed and recreated
      expect(sidebarEl.querySelector('.group')).toBe(group)
      expect(group.querySelector('.vp-sidebar-item.level-0')).toBe(groupItem)
      expect(group.textContent).toContain('Other')
      expect(group.textContent).not.toContain('Install')
    } finally {
      wrapper.unmount()
    }
  })

  it('should resolve the sidebar data once when the layout is mounted', async () => {
    const client = await createTestClient({
      clientConfigs: await createClientConfigs(),
      content: '<h1 id="hello">Hello</h1>',
      page: { path: '/guide/', title: 'Guide' },
      themeData: {
        sidebar: [
          { text: 'Guide', items: [{ text: 'Intro', link: '/guide/' }] },
        ],
      },
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      // the sidebar watch already resolves the data on setup, the content
      // update must not resolve it again
      expect(resolveSidebarDataSpy).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
    }
  })
})
