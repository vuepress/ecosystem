// @vitest-environment happy-dom
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import { BiliBiliEmbed } from '../../src/client/components/BiliBiliEmbed.js'

/**
 * Render a component with props and attrs
 *
 * `mountVuePress()` mounts the root component without props, so the component
 * under test is wrapped in a component that passes them.
 *
 * @param component - Component to mount / 要挂载的组件
 * @param props - Props to pass / 要传入的 props
 * @param attrs - Fallthrough attributes to pass / 要传入的透传属性
 * @returns The mounted wrapper / 挂载后的 wrapper
 */
const mount = (
  component: Component,
  props: Record<string, unknown> = {},
  attrs: Record<string, unknown> = {},
): ReturnType<typeof mountVuePress> =>
  mountVuePress({
    rootComponent: defineComponent({
      name: 'ComponentFixture',
      setup: () => (): VNode => h(component, { ...props, ...attrs }),
    }),
  })

describe('bilibili embed', () => {
  it('should render the player in a wrapper with its own class', async () => {
    const wrapper = await mount(BiliBiliEmbed, { bvid: 'BV1xx411c7mD' })
    const container = wrapper.find('.vp-bilibili')

    expect(container.exists()).toBe(true)
    expect(container.find('.vp-bilibili-iframe').exists()).toBe(true)
    expect(container.find('a.sr-only').attributes('href')).toContain(
      'bvid=BV1xx411c7mD',
    )
  })

  it('should pass fallthrough attributes to the wrapper', async () => {
    const wrapper = await mount(
      BiliBiliEmbed,
      { bvid: 'BV1xx411c7mD' },
      {
        id: 'bilibili-player',
        class: 'custom-embed',
        style: 'border: 1px solid red',
      },
    )
    const container = wrapper.find('.vp-bilibili')

    expect(container.attributes('id')).toBe('bilibili-player')
    // A duplicate means the attributes are merged twice, which happens when
    // `inheritAttrs: false` is missing. `classList` dedupes, so check the
    // attribute itself.
    expect(container.attributes('class')).toBe('vp-bilibili custom-embed')
    expect(container.attributes('style')).toContain('border: 1px solid red')
    expect(wrapper.find('.vp-bilibili-iframe').attributes('id')).toBeUndefined()
  })

  it('should keep the final height before the player loads', async () => {
    const wrapper = await mount(BiliBiliEmbed, {
      bvid: 'BV1xx411c7mD',
      height: 360,
    })
    const container = wrapper.find('.vp-bilibili')

    expect(container.attributes('style')).toContain('height: 360px')
    expect(
      wrapper.find('.vp-bilibili-iframe').attributes('style'),
    ).toBeUndefined()
  })

  it('should show the loading indicator until the player loads', async () => {
    const wrapper = await mount(BiliBiliEmbed, { bvid: 'BV1xx411c7mD' })

    expect(wrapper.find('.vp-bilibili-loading').exists()).toBe(true)

    await wrapper.find('.vp-bilibili-iframe').trigger('load')

    expect(wrapper.find('.vp-bilibili-loading').exists()).toBe(false)
  })

  it('should load the player lazily', async () => {
    const wrapper = await mount(BiliBiliEmbed, { bvid: 'BV1xx411c7mD' })

    expect(wrapper.find('.vp-bilibili-iframe').attributes('loading')).toBe(
      'lazy',
    )
  })

  it('should render no player without a video id', async () => {
    const wrapper = await mount(BiliBiliEmbed)

    expect(wrapper.find('.vp-bilibili').exists()).toBe(true)
    expect(wrapper.find('iframe').exists()).toBe(false)
  })
})
