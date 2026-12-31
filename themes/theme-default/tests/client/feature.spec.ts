// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import VPFeature from '../../src/client/components/VPFeature.vue'
import type { FeatureIcon } from '../../src/shared/index.js'

const VPIcon = defineComponent({
  name: 'VPIcon',
  props: { icon: { type: String, required: true } },
  setup:
    (props): (() => VNode) =>
    () =>
      h('i', { 'class': 'vp-icon', 'data-icon': props.icon }),
})

const mountFeature = (props: {
  title: string
  details?: string | string[]
  icon?: FeatureIcon
}): ReturnType<typeof mount> =>
  mount(VPFeature, {
    props,
    global: { components: { VPIcon } },
  })

describe('vp-feature', () => {
  it('should render an inline SVG icon as HTML when it contains a colon', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" style="color: red"><path d="M0 0h24v24H0z" /></svg>'
    const wrapper = mountFeature({
      title: 'Fast',
      details: 'Build fast',
      icon: svg,
    })

    expect(wrapper.find('.icon > svg').exists()).toBe(true)
    expect(wrapper.find('.vp-icon').exists()).toBe(false)
  })

  it('should render an iconify icon name with VPIcon', () => {
    const wrapper = mountFeature({
      title: 'Fast',
      details: 'Build fast',
      icon: 'mdi:github',
    })

    expect(wrapper.find('.vp-icon').attributes('data-icon')).toBe('mdi:github')
  })

  it('should render an emoji icon as HTML', () => {
    const wrapper = mountFeature({
      title: 'Fast',
      details: 'Build fast',
      icon: '🚀',
    })

    expect(wrapper.find('.icon').html()).toContain('🚀')
  })

  it('should render array details as a list', () => {
    const wrapper = mountFeature({
      title: 'Fast',
      details: ['Build fast', 'Ship soon'],
    })

    const items = wrapper.findAll('ul.details > li')

    expect(items).toHaveLength(2)
    expect(items[0]?.text()).toBe('Build fast')
    expect(items[1]?.text()).toBe('Ship soon')
  })

  it('should render string details as a paragraph', () => {
    const wrapper = mountFeature({ title: 'Fast', details: 'Build fast' })

    expect(wrapper.find('p.details').text()).toBe('Build fast')
    expect(wrapper.find('ul.details').exists()).toBe(false)
  })
})
