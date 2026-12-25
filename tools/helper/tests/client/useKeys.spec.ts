// @vitest-environment happy-dom

import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { useKeys } from '../../src/client/composables/useKeys.js'

const mountUseKeys = (
  hotKeys: string[],
): { action: Mock<() => void>; wrapper: VueWrapper } => {
  const action = vi.fn<() => void>()
  const wrapper = mount(
    defineComponent({
      setup() {
        useKeys(hotKeys, action)

        return (): ReturnType<typeof h> => h('div')
      },
    }),
  )

  return { action, wrapper }
}

const dispatchKeydown = (
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })

  window.dispatchEvent(event)

  return event
}

describe(useKeys, () => {
  it('should trigger a string hotkey and prevent its default action', () => {
    const { action, wrapper } = mountUseKeys(['s'])

    const event = dispatchKeydown('s')

    expect(action).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)

    wrapper.unmount()
  })

  it('should not hijack system shortcuts that share a string hotkey', () => {
    const { action, wrapper } = mountUseKeys(['s', 'f', '/'])

    const metaS = dispatchKeydown('s', { metaKey: true })
    const ctrlS = dispatchKeydown('s', { ctrlKey: true })
    const ctrlF = dispatchKeydown('f', { ctrlKey: true })
    const altSlash = dispatchKeydown('/', { altKey: true })

    expect(action).not.toHaveBeenCalled()
    expect(metaS.defaultPrevented).toBe(false)
    expect(ctrlS.defaultPrevented).toBe(false)
    expect(ctrlF.defaultPrevented).toBe(false)
    expect(altSlash.defaultPrevented).toBe(false)

    wrapper.unmount()
  })
})
