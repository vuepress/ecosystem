// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import { getSearchButtonTemplate } from '../../src/client/utils/getSearchButtonTemplate.js'

const render = (
  options?: Parameters<typeof getSearchButtonTemplate>[0],
): HTMLDivElement => {
  const container = document.createElement('div')

  container.innerHTML = getSearchButtonTemplate(options)

  return container
}

const getButton = (container: HTMLDivElement): HTMLButtonElement =>
  container.querySelector('button')!

// the markup before the template escaped its inputs
const DEFAULT_TEMPLATE =
  '<button type="button" class="docsearch-btn" aria-label="Search"><span class="docsearch-btn-icon-container"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" class="docsearch-modal-btn-icon"><path fill="currentColor" d="M21.71 20.29L18 16.61A9 9 0 1 0 16.61 18l3.68 3.68a1 1 0 0 0 1.42 0a1 1 0 0 0 0-1.39ZM11 18a7 7 0 1 1 7-7a7 7 0 0 1-7 7Z"></path></svg></span><span class="docsearch-btn-placeholder">Search</span><span class="docsearch-btn-keys"><kbd class="docsearch-btn-key">Ctrl</kbd><kbd class="docsearch-btn-key">K</kbd></span></button>'

describe('search button template', () => {
  it('should keep the markup of a plain text unchanged', () => {
    const container = render()

    expect(container.innerHTML).toBe(DEFAULT_TEMPLATE)
  })

  it('should fall back to the button text for the aria-label', () => {
    const container = render({ buttonText: 'Search docs' })

    expect(getButton(container).getAttribute('aria-label')).toBe('Search docs')
  })

  it('should escape special characters in the button texts', () => {
    // `&amp;` tells an escaped `&` from a bare one, which is decoded as-is
    const text = `Search <b>docs</b> & "quoted" &amp; 'text'`
    const container = render({ buttonText: text, buttonAriaLabel: text })
    const button = getButton(container)

    // no element is injected, and no attribute is added or overwritten
    expect(container.children).toHaveLength(1)
    expect(container.querySelector('b')).toBeNull()
    expect(container.querySelectorAll('*')).toHaveLength(
      render().querySelectorAll('*').length,
    )
    expect(button.attributes).toHaveLength(
      getButton(render()).attributes.length,
    )

    // the raw text is shown as-is
    expect(
      container.querySelector('.docsearch-btn-placeholder')?.textContent,
    ).toBe(text)
    expect(button.getAttribute('aria-label')).toBe(text)
  })

  it('should not allow a text to inject an attribute', () => {
    const text = `" onmouseover="alert(1)" data-injected="`
    const container = render({ buttonText: text, buttonAriaLabel: text })
    const button = getButton(container)

    expect(button.hasAttribute('onmouseover')).toBe(false)
    expect(button.dataset).not.toHaveProperty('injected')
    expect(
      container.querySelector('.docsearch-btn-placeholder')?.textContent,
    ).toBe(text)
    expect(button.getAttribute('aria-label')).toBe(text)
  })
})
