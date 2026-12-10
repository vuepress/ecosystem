// @vitest-environment happy-dom

import { collapsedLines } from '@vuepress/highlighter-helper'
import { setupCollapsedLines } from '@vuepress/highlighter-helper/client'
import { createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

const CODE = Array.from(
  { length: 20 },
  (_, index) => `const value${index} = ${index}`,
).join('\n')

const scrollIntoView = vi.fn<() => void>()

// oxlint-disable-next-line vitest/require-hook -- the stub is installed once for all the cases
Object.defineProperty(Element.prototype, 'scrollIntoView', {
  configurable: true,
  value: scrollIntoView,
  writable: true,
})

// oxlint-disable-next-line vitest/require-hook -- the listeners are installed once for all the cases
setupCollapsedLines()

/**
 * Render a collapsed code block into the document
 *
 * 在文档中渲染一个折叠的代码块
 */
const renderCollapsedCodeBlock = (): void => {
  const md = createTestMarkdown()

  // mimic the fence renderer of the highlighter plugins
  md.renderer.rules.fence = (tokens, index): string => {
    const token = tokens[index]
    const lang = token.info.trim().split(/\s+/u)[0] || 'text'

    return `<div class="language-${lang}"><pre><code class="language-${lang}">${md.utils.escapeHtml(token.content)}</code></pre></div>`
  }

  md.use(collapsedLines, { collapsedLines: 5 })

  document.body.innerHTML = md.render(`\`\`\`js\n${CODE}\n\`\`\``, {})
}

const setupTest = (): { block: HTMLElement; toggle: HTMLElement } => {
  scrollIntoView.mockClear()
  renderCollapsedCodeBlock()

  const toggle = document.querySelector<HTMLElement>('.vp-collapsed-lines')!
  const block = toggle.parentElement!

  return { block, toggle }
}

const pressKey = (target: HTMLElement, key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    key,
  })

  target.dispatchEvent(event)

  return event
}

describe(setupCollapsedLines, () => {
  it('exposes the collapsed state through a focusable button', () => {
    const { toggle } = setupTest()

    expect(toggle.getAttribute('role')).toBe('button')
    expect(toggle.getAttribute('tabindex')).toBe('0')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-label')).toBe('Expand code block')

    toggle.focus()

    expect(document.activeElement).toBe(toggle)
  })

  it('toggles the code block and the aria state on click', () => {
    const { block, toggle } = setupTest()

    expect(block.classList.contains('collapsed')).toBe(true)

    toggle.click()

    expect(block.classList.contains('collapsed')).toBe(false)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.getAttribute('aria-label')).toBe('Collapse code block')

    toggle.click()

    expect(block.classList.contains('collapsed')).toBe(true)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-label')).toBe('Expand code block')
  })

  it('expands the code block with the Enter key', () => {
    const { block, toggle } = setupTest()

    toggle.focus()

    const event = pressKey(toggle, 'Enter')

    expect(event.defaultPrevented).toBe(true)
    expect(block.classList.contains('collapsed')).toBe(false)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(toggle)
  })

  it('collapses the code block with the Space key', () => {
    const { block, toggle } = setupTest()

    pressKey(toggle, 'Enter')

    expect(block.classList.contains('collapsed')).toBe(false)

    const event = pressKey(toggle, ' ')

    expect(event.defaultPrevented).toBe(true)
    expect(block.classList.contains('collapsed')).toBe(true)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })

  it('ignores keys other than Enter and Space', () => {
    const { block, toggle } = setupTest()

    const event = pressKey(toggle, 'a')

    expect(event.defaultPrevented).toBe(false)
    expect(block.classList.contains('collapsed')).toBe(true)
  })

  it('ignores events whose target is not an HTMLElement', () => {
    const onError = vi.fn<() => void>()

    window.addEventListener('error', onError)

    const clickEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    })
    const keydownEvent = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'Enter',
    })

    document.dispatchEvent(clickEvent)
    document.dispatchEvent(keydownEvent)

    window.removeEventListener('error', onError)

    expect(onError).not.toHaveBeenCalled()
    expect(clickEvent.defaultPrevented).toBe(false)
    expect(keydownEvent.defaultPrevented).toBe(false)
  })
})
