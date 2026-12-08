// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import { createTestClient } from '@vuepress/test-utils/client'
import type { TestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import VPSidebar from '../../src/client/components/VPSidebar.vue'
import { registerWatchers } from '../../src/client/composables/index.js'
import { createClientConfigs } from './utils.js'

const { hasActiveLinkSpy } = vi.hoisted(() => ({
  hasActiveLinkSpy:
    vi.fn<
      (
        path: string,
        hash: string,
        items: unknown,
        skipHashCheck?: boolean,
      ) => void
    >(),
}))

// count the recursive active-link checks of the theme without changing them
vi.mock(import('@vuepress/theme-helper/shared'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    hasActiveLink: (
      ...args: Parameters<typeof actual.hasActiveLink>
    ): boolean => {
      hasActiveLinkSpy(...args)

      return actual.hasActiveLink(...args)
    },
  }
})

const sidebar = [
  {
    text: 'Hash group',
    items: [{ text: 'Section', link: '#section' }],
  },
  {
    text: 'Plain group',
    items: [{ text: 'Install', link: '/guide/install.html' }],
  },
]

const mountSidebar = async (): Promise<{
  client: TestClient
  wrapper: VueWrapper
}> => {
  const client = await createTestClient({
    clientConfigs: await createClientConfigs(),
    page: { path: '/guide/', title: 'Guide' },
    routes: { '/guide/install.html': {} },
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

describe('sidebar item hash sensitivity', () => {
  it('should only recheck the items whose subtree contains a hash link when the hash changes', async () => {
    const { client, wrapper } = await mountSidebar()

    try {
      const groups = (): HTMLElement[] => [
        ...document.querySelectorAll<HTMLElement>('.vp-sidebar .group'),
      ]
      const [hashGroup, plainGroup] = groups()

      // neither group is active before the hash is reached
      expect(hashGroup.querySelector('.is-active')).toBeNull()
      expect(plainGroup.querySelector('.is-active')).toBeNull()

      hasActiveLinkSpy.mockClear()

      // the active header links update the hash on scroll, only the subtree
      // that contains a link with hash can be affected by such a change
      await client.router.push({ path: '/guide/', hash: '#section' })
      await nextTick()
      await nextTick()

      const { calls } = hasActiveLinkSpy.mock
      const plainGroupCalls = calls.filter((call) =>
        JSON.stringify(call[2]).includes('/guide/install.html'),
      )
      const hashGroupCalls = calls.filter((call) =>
        JSON.stringify(call[2]).includes('#section'),
      )

      expect(plainGroupCalls).toHaveLength(0)
      expect(hashGroupCalls.length).toBeGreaterThan(0)

      // the hash link and its group are active, the group without hash link is
      // not affected
      expect(
        hashGroup.querySelector('.vp-sidebar-item.level-1')?.classList,
      ).toContain('is-active')
      expect(
        hashGroup.querySelector('.vp-sidebar-item.level-0')?.classList,
      ).toContain('has-active')
      expect(plainGroup.querySelector('.is-active')).toBeNull()
      expect(
        plainGroup.querySelector('.vp-sidebar-item.level-0')?.classList,
      ).not.toContain('has-active')
    } finally {
      wrapper.unmount()
    }
  })

  it('should keep the hash link active when the page is left and returned to', async () => {
    const { client, wrapper } = await mountSidebar()

    try {
      const hashGroup = (): HTMLElement | null =>
        document.querySelector<HTMLElement>('.vp-sidebar .group')

      await client.router.push({ path: '/guide/', hash: '#section' })
      await nextTick()

      expect(hashGroup()?.querySelector('.is-active')).not.toBeNull()

      // leaving the page deactivates the link, the hash is irrelevant on
      // another page
      await client.router.push('/guide/install.html')
      await nextTick()

      expect(hashGroup()?.querySelector('.is-active')).toBeNull()

      // returning to the page with the hash activates it again
      await client.router.push({ path: '/guide/', hash: '#section' })
      await nextTick()

      expect(hashGroup()?.querySelector('.is-active')).not.toBeNull()
    } finally {
      wrapper.unmount()
    }
  })
})
