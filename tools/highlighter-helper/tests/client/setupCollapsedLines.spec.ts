// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the listeners are registered once, and the DOM and stubs are reset after each test
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { setupCollapsedLines } from '../../src/client/composables/setupCollapsedLines.js'

type ContentUpdatedReason = 'beforeUnmount' | 'mounted' | 'updated'

const selector =
  'div[class*="language-"].has-collapsed-lines > .collapsed-lines'

const { contentUpdatedCallbacks } = vi.hoisted(() => ({
  contentUpdatedCallbacks: [] as ((reason: ContentUpdatedReason) => unknown)[],
}))

// `onContentUpdated` is normally triggered by the `Content` component, which is
// not part of these tests, so the callback is captured and invoked directly
vi.mock(import('vuepress/client'), async (loadModule) => {
  const actual = await loadModule()

  return {
    ...actual,
    onContentUpdated: (
      handler: (reason: ContentUpdatedReason) => unknown,
    ): void => {
      contentUpdatedCallbacks.push(handler)
    },
  }
})

const scrollIntoView = vi.fn<() => void>()

interface Harness {
  block: HTMLElement
  toggle: HTMLElement
}

/**
 * Render a collapsed lines code block and simulate the mount of the content
 * component, which is what triggers `onContentUpdated`.
 *
 * @returns The code block and the collapsed lines toggle / 代码块与折叠行开关
 */
const render = (): Harness => {
  const block = document.createElement('div')

  block.className = 'language-js has-collapsed-lines'

  const toggle = document.createElement('div')

  toggle.className = 'collapsed-lines'
  block.append(toggle)
  document.body.append(block)

  for (const handler of contentUpdatedCallbacks) handler('mounted')

  return { block, toggle }
}

const click = (element: Element): void => {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

const press = (element: Element, key: string): void => {
  element.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key }))
}

describe(setupCollapsedLines, () => {
  // The listeners are bound to the window, so they are registered once for all
  // tests
  beforeAll(() => {
    setupCollapsedLines({ selector })
  })

  beforeEach(() => {
    // happy-dom has no layout, so `scrollIntoView` is stubbed as the only
    // observable side effect of a collapsing toggle
    Element.prototype.scrollIntoView = scrollIntoView
  })

  afterEach(() => {
    document.body.innerHTML = ''
    scrollIntoView.mockReset()
  })

  it('exposes the collapsed lines toggle as a button', () => {
    const { toggle } = render()

    expect(toggle.getAttribute('role')).toBe('button')
    expect(toggle.getAttribute('tabindex')).toBe('0')
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
  })

  it('toggles the code block on click and keeps aria-expanded in sync', () => {
    const { block, toggle } = render()

    click(toggle)

    expect(block.classList.contains('collapsed')).toBe(true)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(scrollIntoView).toHaveBeenCalledTimes(1)

    click(toggle)

    expect(block.classList.contains('collapsed')).toBe(false)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('toggles with Enter and Space but ignores other keys', () => {
    const { block, toggle } = render()

    press(toggle, 'a')

    expect(block.classList.contains('collapsed')).toBe(false)

    press(toggle, 'Enter')

    expect(block.classList.contains('collapsed')).toBe(true)

    press(toggle, ' ')

    expect(block.classList.contains('collapsed')).toBe(false)
  })

  it('ignores clicks on elements that do not match the selector', () => {
    const { block } = render()
    const other = document.createElement('div')

    document.body.append(other)
    click(other)

    expect(block.classList.contains('collapsed')).toBe(false)
  })
})
