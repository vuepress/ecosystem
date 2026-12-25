// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import VPLocalNavOutlineDropdown from '../../src/client/components/VPLocalNavOutlineDropdown.vue'
import type { OutlineItem } from '../../src/shared/index.js'
import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

const createHeaders = (): OutlineItem[] => [
  {
    children: [],
    element: document.createElement('h2'),
    level: 2,
    link: '#section',
    title: 'Section',
  },
]

const mountDropdown = async (): Promise<
  Awaited<ReturnType<typeof mountVuePress>>
> =>
  mountVuePress({
    attachTo: document.body,
    clientConfigs: await createClientConfigs(),
    content: '<h2 id="section">Section</h2>',
    page: { path: '/guide/', title: 'Guide' },
    rootComponent: defineComponent({
      setup: () => (): VNode =>
        h(VPLocalNavOutlineDropdown as Component, {
          headers: createHeaders(),
          navHeight: 0,
        }),
    }),
  })

/**
 * Open the dropdown by clicking its toggle button
 *
 * @param wrapper - The mounted dropdown / 已挂载的下拉框
 */
const openDropdown = async (
  wrapper: Awaited<ReturnType<typeof mountVuePress>>,
): Promise<void> => {
  await wrapper.find('button').trigger('click')
  await nextTick()
}

describe('local nav outline dropdown', () => {
  it('should not navigate when the return to top link is clicked', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue(undefined)
    const wrapper = await mountDropdown()

    try {
      await openDropdown(wrapper)

      const link = wrapper.find('.top-link').element
      let defaultPrevented = false
      const onClick = ({ defaultPrevented: prevented }: Event): void => {
        defaultPrevented = prevented
      }

      document.addEventListener('click', onClick)
      link.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      )
      document.removeEventListener('click', onClick)

      // the handler scrolls smoothly, the browser must not follow the `#`
      // href, otherwise the URL gets a trailing hash and the page jumps
      expect(defaultPrevented).toBe(true)
      expect(scrollTo).toHaveBeenCalledWith({
        behavior: 'smooth',
        left: 0,
        top: 0,
      })
    } finally {
      wrapper.unmount()
      scrollTo.mockRestore()
    }
  })

  it('should return the focus to the toggle button when closed by Escape', async () => {
    const wrapper = await mountDropdown()

    try {
      await openDropdown(wrapper)

      const outlineLink = wrapper.find('.outline a.outline-link')
        .element as HTMLElement

      outlineLink.focus()

      expect(document.activeElement).toBe(outlineLink)

      window.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
      )
      await nextTick()

      const button = wrapper.find('button').element

      expect(wrapper.find('.items').exists()).toBe(false)
      expect(document.activeElement).toBe(button)
    } finally {
      wrapper.unmount()
    }
  })
})
