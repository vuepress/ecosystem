// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import { getSearchButtonTemplate } from '../../src/client/utils/getSearchButtonTemplate.js'

const globals = globalThis as typeof globalThis & {
  __VUEPRESS_SSR__?: boolean
}

const render = (
  options?: Parameters<typeof getSearchButtonTemplate>[0],
): HTMLDivElement => {
  const ssr = globals.__VUEPRESS_SSR__
  const container = document.createElement('div')

  // `__VUEPRESS_SSR__` is the runtime global of the client, it keeps the meta
  // key of the template independent of the platform running the test
  globals.__VUEPRESS_SSR__ = true
  container.innerHTML = getSearchButtonTemplate(options)
  globals.__VUEPRESS_SSR__ = ssr

  return container
}

const getButton = (container: HTMLDivElement): HTMLButtonElement =>
  container.querySelector('button')!

// the markup before the template escaped its inputs
const DEFAULT_TEMPLATE =
  '<button type="button" aria-label="Search" aria-keyshortcuts="Control+k" class="DocSearch DocSearch-Button"><span class="DocSearch-Button-Container"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" class="DocSearch-Search-Icon"><circle cx="11" cy="11" r="8" stroke="currentColor" fill="none" stroke-width="1.4"></circle><path d="m21 21-4.3-4.3" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg><span class="DocSearch-Button-Placeholder">Search</span></span><span class="DocSearch-Button-Keys"><kbd class="DocSearch-Button-Key DocSearch-Button-Key--ctrl">Ctrl</kbd><kbd class="DocSearch-Button-Key">K</kbd></span></button>'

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
      container.querySelector('.DocSearch-Button-Placeholder')?.textContent,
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
      container.querySelector('.DocSearch-Button-Placeholder')?.textContent,
    ).toBe(text)
    expect(button.getAttribute('aria-label')).toBe(text)
  })
})
