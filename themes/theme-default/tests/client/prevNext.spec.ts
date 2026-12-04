import type { TestRouteOptions } from '@vuepress/test-utils/client'
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

const toRoutes = (
  pages: { path: string; title: string }[],
): Record<string, TestRouteOptions> =>
  Object.fromEntries(
    pages.map(({ path, title }) => [
      path,
      {
        pageData: { path, title },
        meta: { title },
      },
    ]),
  )

const routes = toRoutes([
  { path: '/guide/a.html', title: 'A' },
  { path: '/guide/b.html', title: 'B' },
  { path: '/guide/x.html', title: 'X' },
])

const renderGuidePage = async (
  pagePath: string,
  options: {
    frontmatter?: Record<string, unknown>
    themeData?: Record<string, unknown>
  } = {},
): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: '<h1 id="title">Page</h1>',
    page: {
      path: pagePath,
      title: 'A',
      ...(options.frontmatter ? { frontmatter: options.frontmatter } : {}),
    },
    routes,
    site: { title: 'My Site' },
    themeData: options.themeData ?? {},
  })

// the sidebar of the layout is rendered before the doc footer, so the footer
// link must be read from the footer section only
const sliceFooter = (html: string): string => {
  const start = html.indexOf('<footer class="vp-doc-footer"')

  return start === -1 ? '' : html.slice(start, html.indexOf('</footer>', start))
}

describe('previous/next page links', () => {
  it('should follow the sidebar of the frontmatter', async () => {
    const sidebar = [
      { text: 'X', link: '/guide/x.html' },
      { text: 'B', link: '/guide/b.html' },
    ]
    const frontmatterSidebar = [
      { text: 'A', link: '/guide/a.html' },
      { text: 'B', link: '/guide/b.html' },
    ]

    const html = await renderGuidePage('/guide/b.html', {
      frontmatter: { sidebar: frontmatterSidebar },
      themeData: { sidebar: { '/guide/': sidebar } },
    })
    const footer = sliceFooter(html)

    // `b` is the second page of the frontmatter sidebar, so the previous page
    // is `a`, while the theme sidebar would make `x` the next page
    expect(footer).toContain('href="/guide/a.html"')
    expect(footer).not.toContain('href="/guide/x.html"')
  })

  it('should not render an empty footer for a string prev without a neighbor', async () => {
    const html = await renderGuidePage('/guide/a.html', {
      frontmatter: { prev: 'Previous page' },
      themeData: { sidebar: [{ text: 'A', link: '/guide/a.html' }] },
    })

    // the string is the text of the previous page link, and the page has no
    // previous page in the sidebar, so there is nothing to render
    expect(html).not.toContain('class="vp-doc-footer"')
  })

  it('should not render an empty footer for a string next without a sidebar', async () => {
    const html = await renderGuidePage('/guide/x.html', {
      frontmatter: { next: 'Next page' },
    })

    // the string is the text of the next page link, and no sidebar provides a
    // page to link to, so there is nothing to render
    expect(html).not.toContain('class="vp-doc-footer"')
  })

  it('should render the previous page link of the sidebar', async () => {
    const html = await renderGuidePage('/guide/b.html', {
      themeData: {
        sidebar: [
          { text: 'A', link: '/guide/a.html' },
          { text: 'B', link: '/guide/b.html' },
        ],
      },
    })
    const footer = sliceFooter(html)

    expect(footer).toContain('href="/guide/a.html"')
    expect(footer).toContain('A')
  })

  it('should let the frontmatter link take precedence over the sidebar', async () => {
    const html = await renderGuidePage('/guide/b.html', {
      frontmatter: { prev: { text: 'Custom', link: '/custom.html' } },
      themeData: {
        sidebar: [
          { text: 'A', link: '/guide/a.html' },
          { text: 'B', link: '/guide/b.html' },
        ],
      },
    })

    expect(sliceFooter(html)).toContain('href="/custom.html"')
  })
})
