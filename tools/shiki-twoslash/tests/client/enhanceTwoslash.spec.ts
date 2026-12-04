// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'

import { enhanceTwoslash } from '../../src/client/enhanceTwoslash.js'

const { recomputeAllPoppers } = vi.hoisted(() => ({
  recomputeAllPoppers: vi.fn<() => void>(),
}))

// FloatingVue needs a layout to position the poppers, so the call of
// `recomputeAllPoppers` is the only observable behavior here
vi.mock(import('floating-vue'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    default: { install: (): void => {} },
    recomputeAllPoppers,
  } as unknown as typeof actual
})

// Dispatched by `VPCodeTabs` of `@vuepress/plugin-markdown-tab`
const CODE_TAB_ACTIVATE_EVENT = 'vuepress:codeTabActivate'

// Enhance a new app, which registers the listener on the first call
const enhanceApp = (): void => {
  enhanceTwoslash(createApp({ render: (): null => null }))
}

describe(enhanceTwoslash, () => {
  it('recomputes the poppers when a code tab is switched', () => {
    enhanceApp()
    recomputeAllPoppers.mockReset()

    window.dispatchEvent(new CustomEvent(CODE_TAB_ACTIVATE_EVENT))

    expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)
  })

  it('ignores the events that do not switch a code tab', () => {
    enhanceApp()
    recomputeAllPoppers.mockReset()

    window.dispatchEvent(new Event('click'))
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new CustomEvent('vuepress:codeTabSwitching'))

    expect(recomputeAllPoppers).not.toHaveBeenCalled()
  })

  it('registers the listener only once', () => {
    enhanceApp()
    enhanceApp()
    recomputeAllPoppers.mockReset()

    window.dispatchEvent(new CustomEvent(CODE_TAB_ACTIVATE_EVENT))

    expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)
  })
})
