// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import VPThemeIcon from '../../src/client/components/VPThemeIcon.vue'

const VPIcon = defineComponent({
  name: 'VPIcon',
  props: { icon: { type: String, required: true } },
  setup:
    (props): (() => VNode) =>
    () =>
      h('span', { 'class': 'vp-icon', 'data-icon': props.icon }),
})

const Wrapper = defineComponent({
  props: { icon: { type: String, required: true } },
  setup:
    (props): (() => VNode) =>
    () =>
      h(VPThemeIcon, { icon: props.icon }),
})

describe('vp-theme-icon', () => {
  it('should switch from a theme icon class to an iconify icon', async () => {
    const wrapper = mount(Wrapper, {
      props: { icon: 'vpi-home' },
      global: { components: { VPIcon } },
    })

    expect(wrapper.find('span.vp-theme-icon').classes()).toContain('vpi-home')

    await wrapper.setProps({ icon: 'custom:icon' })

    expect(wrapper.find('.vp-icon').attributes('data-icon')).toBe('custom:icon')
  })

  it('should switch from an iconify icon to a theme icon class', async () => {
    const wrapper = mount(Wrapper, {
      props: { icon: 'custom:icon' },
      global: { components: { VPIcon } },
    })

    expect(wrapper.find('.vp-icon').attributes('data-icon')).toBe('custom:icon')

    await wrapper.setProps({ icon: 'vpi-home' })

    expect(wrapper.find('span.vp-theme-icon').classes()).toContain('vpi-home')
  })
})
