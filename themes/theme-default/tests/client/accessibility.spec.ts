import { stubClientDefines } from '@vuepress/test-utils'
import type {
  TestClientOptions,
  TestRouteOptions,
} from '@vuepress/test-utils/client'
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { resolveThemeLocaleText } from '../../src/shared/locales/index.js'
import { createClientConfigs, stubThemeTexts } from './utils.js'

// the texts are injected by the build, so stub every language used below
// oxlint-disable-next-line vitest/require-hook
stubThemeTexts([
  'de-AT',
  'de-CH',
  'en-GB',
  'en-US',
  'zh-CN',
  'zh-Hans-HK',
  'zh-Hant-HK',
  'zh-HK',
  'zh-mo',
  'ZH-hant-hk',
])

type SiteLocales = NonNullable<
  NonNullable<TestClientOptions['site']>['locales']
>

const guideSidebar = [
  { text: 'A', link: '/guide/a.html' },
  { text: 'Guide', link: '/guide/' },
  {
    text: 'Group',
    collapsible: true,
    items: [{ text: 'B', link: '/guide/b.html' }],
  },
  {
    text: 'Other Group',
    collapsible: true,
    items: [{ text: 'C', link: '/guide/c.html' }],
  },
]

const zhSidebar = [
  {
    text: '分组',
    collapsible: true,
    items: [{ text: 'B', link: '/zh/guide/b.html' }],
  },
]

const toRoutes = (
  pages: { path: string; title: string; relativePath?: string }[],
): Record<string, TestRouteOptions> =>
  Object.fromEntries(
    pages.map(({ path, title, relativePath }) => [
      path,
      {
        pageData: { path, title, ...(relativePath ? { relativePath } : {}) },
        meta: { title },
      },
    ]),
  )

const guideRoutes = toRoutes([
  { path: '/guide/', title: 'Guide' },
  { path: '/guide/a.html', title: 'A' },
  { path: '/guide/b.html', title: 'B' },
  { path: '/guide/c.html', title: 'C' },
])

const zhRoutes = toRoutes([
  { path: '/zh/guide/', title: '指南' },
  { path: '/zh/guide/b.html', title: 'B' },
])

interface RenderOptions {
  pagePath: string
  title: string
  sidebarKey: string
  sidebar: unknown[]
  routes: Record<string, TestRouteOptions>
  themeData?: Record<string, unknown>
  siteLocales?: SiteLocales
}

// Render a page with a collapsible sidebar group and a previous/next pager, so
// that every accessible label of the theme is part of the output.
const renderPage = async ({
  pagePath,
  title,
  sidebarKey,
  sidebar,
  routes,
  themeData = {},
  siteLocales,
}: RenderOptions): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: `<h1 id="title">${title}</h1>`,
    page: { path: pagePath, title },
    routes,
    site: {
      title: 'My Site',
      ...(siteLocales ? { locales: siteLocales } : {}),
    },
    themeData: {
      sidebar: { [sidebarKey]: sidebar },
      ...themeData,
    },
  })

const renderGuidePage = (
  themeData?: Record<string, unknown>,
): Promise<string> =>
  renderPage({
    pagePath: '/guide/',
    title: 'Guide',
    sidebarKey: '/guide/',
    sidebar: guideSidebar,
    routes: guideRoutes,
    themeData,
  })

const sliceSidebar = (html: string): string =>
  html.slice(
    html.indexOf('<aside class="vp-sidebar"'),
    html.indexOf('</aside>', html.indexOf('<aside class="vp-sidebar"')),
  )

const getCarets = (sidebar: string): string[] =>
  [...sidebar.matchAll(/<button[^>]*class="caret"[\s\S]*?<\/button>/gu)].map(
    ([button]) => button,
  )

const getLabelledText = (sidebar: string, button: string): string => {
  const labelledBy = /aria-labelledby="(?<id>[^"]+)"/u.exec(button)!.groups!.id
  const labelledText = sidebar.slice(sidebar.indexOf(`id="${labelledBy}"`))
  const text = labelledText.slice(
    labelledText.indexOf('>') + 1,
    labelledText.indexOf('</'),
  )

  return text
}

describe('accessibility labels', () => {
  it('should label the navigation landmarks with the default English labels', async () => {
    const html = await renderGuidePage()

    expect(html).toContain('aria-label="Sidebar Navigation"')
    expect(html).toContain('aria-label="Pager"')
    // the hidden label spans are replaced by `aria-label`
    expect(html).not.toContain('id="sidebar-aria-label"')
    expect(html).not.toContain('id="doc-footer-aria-label"')
  })

  it('should use the labels given by the theme options', async () => {
    const html = await renderGuidePage({
      sidebarNavLabel: '侧边导航',
      pagerLabel: '翻页',
    })

    expect(html).toContain('aria-label="侧边导航"')
    expect(html).toContain('aria-label="翻页"')
    expect(html).not.toContain('aria-label="Sidebar Navigation"')
    expect(html).not.toContain('aria-label="Pager"')
  })

  it('should let the options of the matching locale override the root ones', async () => {
    const html = await renderGuidePage({
      sidebarNavLabel: 'Root Navigation',
      pagerLabel: 'Root Pager',
      locales: {
        '/': { sidebarNavLabel: '侧边导航', pagerLabel: '翻页' },
      },
    })

    expect(html).toContain('aria-label="侧边导航"')
    expect(html).toContain('aria-label="翻页"')
    expect(html).not.toContain('aria-label="Root Navigation"')
    expect(html).not.toContain('aria-label="Root Pager"')
  })

  it('should read the texts injected at build time', async () => {
    // the build injects only the languages of the site locales, so the client
    // must not carry a table of its own
    const restore = stubClientDefines({
      __THEME_TEXTS__: {
        'en-US': {
          ...resolveThemeLocaleText('en-US'),
          pagerLabel: 'Injected Pager',
          sidebarNavLabel: 'Injected Sidebar',
        },
      },
    })

    try {
      const html = await renderGuidePage()

      expect(html).toContain('aria-label="Injected Sidebar"')
      expect(html).toContain('aria-label="Injected Pager"')
      expect(html).not.toContain('aria-label="Sidebar Navigation"')
    } finally {
      restore()
    }
  })

  it('should use the built-in labels of the language of the site locale', async () => {
    const html = await renderPage({
      pagePath: '/zh/guide/',
      title: '指南',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: zhRoutes,
      siteLocales: { '/zh/': { lang: 'zh-CN', title: '站点' } },
    })

    expect(html).toContain('aria-label="侧边栏导航"')
    expect(html).toContain('aria-label="翻页导航"')
    expect(html).not.toContain('aria-label="Sidebar Navigation"')
  })

  it('should match the built-in labels by the script subtag', async () => {
    const html = await renderPage({
      pagePath: '/zh/guide/',
      title: '指南',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: zhRoutes,
      siteLocales: { '/zh/': { lang: 'zh-Hant-HK', title: '站點' } },
    })

    expect(html).toContain('aria-label="側邊欄導航"')
    expect(html).toContain('aria-label="翻頁導航"')
    expect(html).not.toContain('aria-label="侧边栏导航"')
  })

  it('should use Traditional Chinese for Hong Kong and Macau', async () => {
    const html = await renderPage({
      pagePath: '/zh/guide/',
      title: '指南',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: zhRoutes,
      siteLocales: { '/zh/': { lang: 'zh-HK', title: '站點' } },
    })

    expect(html).toContain('aria-label="側邊欄導航"')
    expect(html).toContain('aria-label="翻頁導航"')
  })

  it('should fall back to the English labels for an unknown language', async () => {
    const html = await renderPage({
      pagePath: '/zh/guide/',
      title: 'Guide',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: zhRoutes,
      siteLocales: { '/zh/': { lang: 'xx-YY', title: 'Site' } },
    })

    expect(html).toContain('aria-label="Sidebar Navigation"')
    expect(html).toContain('aria-label="Pager"')
  })

  it('should use the labels of a non-root locale', async () => {
    const html = await renderPage({
      pagePath: '/zh/guide/',
      title: '指南',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: zhRoutes,
      siteLocales: { '/zh/': { lang: 'zh-CN', title: '站点' } },
      themeData: {
        locales: {
          '/zh/': { sidebarNavLabel: '侧边导航' },
        },
      },
    })

    expect(html).toContain('aria-label="侧边导航"')
    expect(html).not.toContain('aria-label="Sidebar Navigation"')
  })

  it('should name every sidebar caret after the text of its own section', async () => {
    const sidebar = sliceSidebar(await renderGuidePage())
    const carets = getCarets(sidebar)

    expect(carets).toHaveLength(2)
    expect(sidebar).not.toContain('toggle section')

    for (const caret of carets) {
      expect(caret).toContain('aria-expanded="false"')
      // the caret icon is decorative, the accessible name comes from the text
      expect(caret).toContain('aria-hidden="true"')
    }

    expect(getLabelledText(sidebar, carets[0])).toContain('Group')
    expect(getLabelledText(sidebar, carets[1])).toContain('Other Group')

    // each caret references its own text, not a shared id
    const labelledBy = carets.map(
      (caret) => /aria-labelledby="(?<id>[^"]+)"/u.exec(caret)!.groups!.id,
    )

    expect(new Set(labelledBy).size).toBe(2)
  })
})

describe('built-in texts', () => {
  const renderZhPage = (
    themeData: Record<string, unknown> = {},
  ): Promise<string> =>
    renderPage({
      pagePath: '/zh/guide/',
      title: '指南',
      sidebarKey: '/zh/guide/',
      sidebar: zhSidebar,
      routes: toRoutes([
        {
          path: '/zh/guide/',
          title: '指南',
          relativePath: 'zh/guide/index.md',
        },
        { path: '/zh/guide/b.html', title: 'B' },
      ]),
      siteLocales: { '/zh/': { lang: 'zh-CN', title: '站点' } },
      themeData: {
        navbar: [{ text: '首页', link: '/' }],
        editLink: {
          pattern: 'https://github.com/owner/repo/edit/main/:path',
        },
        ...themeData,
      },
    })

  it('should render the texts of the site language', async () => {
    const html = await renderZhPage()

    expect(html).toContain('aria-label="主导航"')
    expect(html).toContain('编辑此页')
    expect(html).toContain('下一页')
    expect(html).not.toContain('Main Navigation')
    expect(html).not.toContain('Edit this page')
    expect(html).not.toContain('Next page')
  })

  it('should prefer the texts given by the theme options', async () => {
    const html = await renderZhPage({
      docFooter: { next: '下一篇' },
      editLink: {
        pattern: 'https://github.com/owner/repo/edit/main/:path',
        text: '改这一页',
      },
    })

    expect(html).toContain('下一篇')
    expect(html).toContain('改这一页')
    expect(html).not.toContain('下一页')
    expect(html).not.toContain('编辑此页')
  })

  it('should translate the not found page', async () => {
    const { default: NotFound } =
      await import('../../src/client/theme-default/NotFound.vue')
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      rootComponent: NotFound,
      page: { path: '/404.html', title: '404' },
      routes: toRoutes([{ path: '/404.html', title: '404' }]),
      site: {
        lang: 'zh-CN',
        title: '站点',
        locales: { '/': { lang: 'zh-CN', title: '站点' } },
      },
    })

    expect(html).toContain('页面未找到')
    expect(html).toContain('带我回家')
    expect(html).not.toContain('PAGE NOT FOUND')
    expect(html).not.toContain('Take me home')
    // the visible text is the accessible name, no label overrides it
    expect(html).not.toContain('aria-label="前往首页"')
    expect(html).not.toContain('aria-label="go to home"')
  })

  it('should use the link label of the not found page when it is set', async () => {
    const { default: NotFound } =
      await import('../../src/client/theme-default/NotFound.vue')
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      rootComponent: NotFound,
      page: { path: '/404.html', title: '404' },
      routes: toRoutes([{ path: '/404.html', title: '404' }]),
      site: {
        lang: 'zh-CN',
        title: '站点',
        locales: { '/': { lang: 'zh-CN', title: '站点' } },
      },
      themeData: { notFound: { linkLabel: '回到首页' } },
    })

    expect(html).toContain('aria-label="回到首页"')
  })

  it('should not render the footer entries that are disabled', async () => {
    const html = await renderZhPage({
      docFooter: { prev: false, next: false },
      editLink: false,
    })

    expect(html).not.toContain('编辑此页')
    expect(html).not.toContain('上一页')
    expect(html).not.toContain('下一页')
  })

  it('should mix the texts of the root and of the locale', async () => {
    const html = await renderZhPage({
      pagerLabel: 'Root pager',
      locales: { '/zh/': { sidebarNavLabel: '侧边导航' } },
    })

    expect(html).toContain('aria-label="侧边导航"')
    expect(html).toContain('aria-label="Root pager"')
    expect(html).not.toContain('aria-label="翻页导航"')
  })
})
