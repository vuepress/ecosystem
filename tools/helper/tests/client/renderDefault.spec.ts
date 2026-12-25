// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import { RenderDefault } from '../../src/client/components/RenderDefault.js'

describe(RenderDefault, () => {
  it('should render the default slot content', () => {
    const wrapper = mount(RenderDefault, {
      slots: {
        default: () => h('p', { class: 'content' }, 'Slot content'),
      },
    })

    expect(wrapper.find('.content').exists()).toBe(true)
    expect(wrapper.find('.content').text()).toBe('Slot content')
  })

  it('should render nothing for an empty default slot', () => {
    const wrapper = mount(RenderDefault, {
      slots: {
        default: () => [],
      },
    })

    expect(wrapper.text()).toBe('')
    expect(wrapper.find('.content').exists()).toBe(false)
  })

  it('should render nothing when the default slot is absent', () => {
    const wrapper = mount(RenderDefault)

    expect(wrapper.text()).toBe('')
    expect(wrapper.find('.content').exists()).toBe(false)
  })
})
