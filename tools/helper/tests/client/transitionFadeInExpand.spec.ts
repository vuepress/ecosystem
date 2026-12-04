// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'

import { FadeInExpandTransition } from '../../src/client/components/Transitions/FadeInExpandTransition.js'

/**
 * Give the transitioned element a layout size, which happy-dom reports as 0.
 *
 * @param el - The transitioned element / 参与过渡的元素
 * @param width - Width of the element / 元素宽度
 * @param height - Height of the element / 元素高度
 */
const setBoxSize = (el: HTMLElement, width: number, height: number): void => {
  Object.defineProperty(el, 'offsetWidth', {
    configurable: true,
    get: () => width,
  })
  Object.defineProperty(el, 'offsetHeight', {
    configurable: true,
    get: () => height,
  })
}

/**
 * Record the max-size style of an element whenever the transition forces a
 * reflow.
 *
 * The leave transition first pins the expanded size, forces a reflow to make
 * the pinned size the transition start point, and then collapses it to `0` in
 * the same tick. Recording the style at the forced reflow is the only way to
 * observe the pinned size.
 *
 * @param el - The transitioned element / 参与过渡的元素
 * @param property - The style property to record / 要记录的样式属性
 * @returns The recorded values in call order / 按调用顺序记录的值
 */
const trackPinnedSize = (
  el: HTMLElement,
  property: 'maxHeight' | 'maxWidth',
): string[] => {
  const values: string[] = []

  Object.defineProperty(el, 'getBoundingClientRect', {
    configurable: true,
    value: () => {
      values.push(el.style[property])
      return new DOMRect()
    },
  })

  return values
}

/**
 * Mount a transition that toggles a sized box.
 *
 * @param width - Whether to use the width transition / 是否使用宽度过渡
 * @param show - Whether the box is shown / 盒子是否显示
 * @returns The mounted wrapper / 挂载的测试包装器
 */
const mountTransition = (width: boolean, show: Ref<boolean>): VueWrapper =>
  mount(
    defineComponent({
      setup: (): (() => VNode | null) => () =>
        h(
          FadeInExpandTransition,
          { width },
          {
            default: () =>
              show.value ? h('div', { class: 'box' }, 'content') : null,
          },
        ),
    }),
    // The real transition is required, otherwise the leave hooks never run.
    { global: { stubs: { transition: false } } },
  )

describe(FadeInExpandTransition, () => {
  it('should collapse along the width when width mode is enabled', async () => {
    const show = ref(true)
    const wrapper = mountTransition(true, show)
    const box = wrapper.find('.box').element as HTMLElement

    setBoxSize(box, 320, 48)
    const maxWidths = trackPinnedSize(box, 'maxWidth')

    show.value = false
    await nextTick()

    expect(maxWidths[0]).toBe('320px')
    expect(maxWidths[1]).toBe('0')
  })

  it('should collapse along the height when width mode is disabled', async () => {
    const show = ref(true)
    const wrapper = mountTransition(false, show)
    const box = wrapper.find('.box').element as HTMLElement

    setBoxSize(box, 320, 48)
    const maxHeights = trackPinnedSize(box, 'maxHeight')

    show.value = false
    await nextTick()

    expect(maxHeights[0]).toBe('48px')
    expect(maxHeights[1]).toBe('0')
  })
})
