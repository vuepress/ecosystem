// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import VPSponsorsGrid from '../../src/client/components/VPSponsorsGrid.vue'

const sponsors = Array.from({ length: 3 }, (_, index) => ({
  name: `Sponsor ${index}`,
  img: `/sponsor-${index}.svg`,
  url: `https://example.com/${index}`,
}))

describe('sponsors grid', () => {
  it('should render empty grid slots as list items', async () => {
    // the two-column breakpoint of the default size fills the row, so a
    // three item grid gets one empty slot
    vi.stubGlobal('matchMedia', (query: string): Partial<MediaQueryList> => ({
      matches: query.includes('30rem'),
      media: query,
    }))

    const wrapper = mount(VPSponsorsGrid, {
      attachTo: document.body,
      props: { data: sponsors },
    })

    try {
      await nextTick()

      const grid = wrapper.element as HTMLElement

      // an empty slot is part of the sponsor list, so it has to be a list
      // item as well, it is decorative and must not be announced
      for (const child of grid.children) expect(child.tagName).toBe('LI')

      const slots = grid.querySelectorAll('li.empty')

      expect(slots).toHaveLength(1)
      expect(slots[0]?.getAttribute('aria-hidden')).toBe('true')
    } finally {
      wrapper.unmount()
      vi.unstubAllGlobals()
    }
  })
})
