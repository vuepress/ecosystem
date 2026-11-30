import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { ClientConfig } from 'vuepress/client'

const createClientConfigs = async (): Promise<ClientConfig[]> => {
  const [{ default: themeDataClientConfig }, { default: themeClientConfig }] =
    await Promise.all([
      import('../../../../plugins/development/plugin-theme-data/src/client/config.js'),
      import('../../src/client/config.js'),
    ])

  return [themeDataClientConfig, themeClientConfig]
}

// Render a `README.md` page. VuePress publishes `README.md` at the path of its
// directory, so the theme has to resolve the current page from the route path
// instead of the file path.
const renderPage = async (
  page: { path: string; title: string; data: { filePathRelative: string } },
  sidebar: { text: string; link: string }[],
): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: `<h1 id="${page.title.toLowerCase()}">${page.title}</h1>`,
    page,
    routes: {
      '/guide/': {
        pageData: { path: '/guide/', title: 'Guide' },
        meta: { title: 'Guide' },
      },
      '/guide/a.html': {
        pageData: { path: '/guide/a.html', title: 'A' },
        meta: { title: 'A' },
      },
      '/guide/b.html': {
        pageData: { path: '/guide/b.html', title: 'B' },
        meta: { title: 'B' },
      },
    },
    site: { title: 'My Site' },
    // the sidebar is selected by the route path of the page
    themeData: { sidebar: { [page.path]: sidebar } },
  })

const readmePage = {
  path: '/guide/',
  title: 'Guide',
  data: { filePathRelative: 'guide/README.md' },
}

const guideSidebar = [
  { text: 'A', link: '/guide/a.html' },
  { text: 'Guide', link: '/guide/' },
  { text: 'B', link: '/guide/b.html' },
]

describe('readme page', () => {
  it('should mark the sidebar item of the page as current', async () => {
    const html = await renderPage(readmePage, guideSidebar)
    const sidebar = html.slice(
      html.indexOf('<aside class="vp-sidebar"'),
      html.indexOf('class="prev-next"'),
    )
    const currentIndex = sidebar.indexOf('aria-current="page"')
    const currentAnchor = sidebar.slice(
      sidebar.lastIndexOf('<a ', currentIndex),
      currentIndex,
    )
    const currentItem = sidebar.slice(currentIndex, currentIndex + 200)

    // the item of the page itself is the only current one, and its link is the
    // route of the page
    expect(sidebar.match(/aria-current="page"/gu)).toHaveLength(1)
    expect(currentAnchor).toContain('href="/guide/"')
    expect(currentItem).toContain('Guide')
  })

  it('should resolve the previous and the next pages of the page', async () => {
    const html = await renderPage(readmePage, guideSidebar)
    const pager = html.slice(html.indexOf('class="prev-next"'))

    expect(pager).toContain('pager-link prev')
    expect(pager).toContain('href="/guide/a.html"')
    expect(pager).toContain('pager-link next')
    expect(pager).toContain('href="/guide/b.html"')
  })

  it('should resolve the page of a permalink from its route path', async () => {
    const html = await renderPage(
      {
        path: '/custom/',
        title: 'Custom',
        data: { filePathRelative: 'guide/a.md' },
      },
      [
        { text: 'Guide', link: '/guide/' },
        { text: 'Custom', link: '/custom/' },
      ],
    )

    // the sidebar of the route is used, although the file path of the page is
    // unrelated to its route
    const sidebar = html.slice(
      html.indexOf('<aside class="vp-sidebar"'),
      html.indexOf('class="prev-next"'),
    )
    const currentIndex = sidebar.indexOf('aria-current="page"')
    const currentAnchor = sidebar.slice(
      sidebar.lastIndexOf('<a ', currentIndex),
      currentIndex,
    )

    expect(sidebar.match(/aria-current="page"/gu)).toHaveLength(1)
    expect(currentAnchor).toContain('href="/custom/"')
  })
})
