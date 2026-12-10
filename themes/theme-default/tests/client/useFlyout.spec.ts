// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useFlyout } from '../../src/client/composables/useFlyout.js'

// the flyout only sees the `focusin` events, so the probe keeps one focusable
// element inside its root and two outside of it
const createProbe = (onBlur: () => void): Component => {
  const onFocus = (): void => undefined

  return defineComponent({
    name: 'FlyoutProbe',
    setup() {
      const el = ref<HTMLElement | null>(null)
      const focus = useFlyout({ el, onFocus, onBlur })

      return (): VNode[] => [
        h('div', { ref: el, class: 'flyout' }, [
          h('button', { class: 'inside-1', type: 'button' }, 'Inside 1'),
          h('button', { class: 'inside-2', type: 'button' }, 'Inside 2'),
        ]),
        h('button', { class: 'outside-1', type: 'button' }, 'Outside 1'),
        h('button', { class: 'outside-2', type: 'button' }, 'Outside 2'),
        h('span', {
          'class': 'focus-state',
          'data-focus': String(focus.value),
        }),
      ]
    },
  })
}

const mountProbe = async (
  onBlur: () => void,
): Promise<Awaited<ReturnType<typeof mountVuePress>>> =>
  mountVuePress({
    attachTo: document.body,
    page: { path: '/', title: 'Home' },
    rootComponent: createProbe(onBlur),
  })

const focusOn = async (selector: string): Promise<void> => {
  const target = document.querySelector<HTMLElement>(selector)!

  target.focus()
  await nextTick()
}

describe(useFlyout, () => {
  it('should not call onBlur when focus was never inside the flyout', async () => {
    const onBlur = vi.fn<() => void>()
    const wrapper = await mountProbe(onBlur)

    try {
      await focusOn('.outside-1')

      expect(onBlur).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
    }
  })

  it('should call onBlur once when focus leaves the flyout', async () => {
    const onBlur = vi.fn<() => void>()
    const wrapper = await mountProbe(onBlur)

    try {
      await focusOn('.inside-1')
      await focusOn('.outside-1')

      expect(onBlur).toHaveBeenCalledTimes(1)

      // a second element outside the flyout is still a blur of the same
      // flyout, not another one
      await focusOn('.outside-2')

      expect(onBlur).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('should keep the focus state when focus moves inside the flyout', async () => {
    const onBlur = vi.fn<() => void>()
    const wrapper = await mountProbe(onBlur)

    try {
      await focusOn('.inside-1')
      await focusOn('.inside-2')

      expect(onBlur).not.toHaveBeenCalled()
      expect(wrapper.find('.focus-state').attributes('data-focus')).toBe('true')
    } finally {
      wrapper.unmount()
    }
  })
})
