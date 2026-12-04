// @vitest-environment happy-dom

import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

interface RenderPageOptions {
  frontmatter?: Record<string, unknown>
  themeData?: Record<string, unknown>
}

const renderPage = async ({
  frontmatter,
  themeData = {},
}: RenderPageOptions = {}): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: '<h1 id="hello">Hello</h1><h2 id="section">Section</h2>',
    page: { path: '/guide/', title: 'Guide', frontmatter },
    site: { title: 'My Site' },
    themeData,
  })

describe('doc aside', () => {
  it('should render the aside by default', async () => {
    const html = await renderPage()

    expect(html).toContain('class="vp-doc-aside"')
  })

  it('should not render the aside when the page disables the outline', async () => {
    const html = await renderPage({ frontmatter: { outline: false } })

    expect(html).not.toContain('class="vp-doc-aside"')
  })

  it('should not render the aside when the theme disables the outline', async () => {
    const html = await renderPage({ themeData: { outline: false } })

    expect(html).not.toContain('class="vp-doc-aside"')
  })

  it('should keep the aside when the page asks for it explicitly', async () => {
    const html = await renderPage({
      frontmatter: { aside: true, outline: false },
    })

    expect(html).toContain('class="vp-doc-aside"')
  })

  it('should prefer the outline label of the page', async () => {
    const html = await renderPage({
      frontmatter: { outline: { label: 'Page outline' } },
      themeData: { outline: { label: 'Theme outline' } },
    })

    expect(html).toContain('Page outline')
    expect(html).not.toContain('Theme outline')
  })

  it('should label the local nav outline dropdown with the page label', async () => {
    // the headers are collected after mount, the server renders the dropdown
    // in its return to top state, so the dropdown label needs a mounted test
    const wrapper = await mountVuePress({
      attachTo: document.body,
      clientConfigs: await createClientConfigs(),
      content: '<h1 id="hello">Hello</h1><h2 id="section">Section</h2>',
      page: {
        path: '/guide/',
        title: 'Guide',
        frontmatter: { outline: { label: 'Page outline' } },
      },
      themeData: { outline: { label: 'Theme outline' } },
    })

    expect(
      wrapper.find('.vp-local-nav-outline-dropdown .menu-text').text(),
    ).toBe('Page outline')

    wrapper.unmount()
  })

  it('should fall back to the outline label of the theme', async () => {
    const html = await renderPage({
      themeData: { outline: { label: 'Theme outline' } },
    })

    expect(html).toContain('Theme outline')
  })
})
