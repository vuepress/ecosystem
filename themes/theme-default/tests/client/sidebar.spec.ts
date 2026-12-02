import { describe, expect, it, vi } from 'vitest'
import type { resolveRoute as resolveRouteType } from 'vuepress/client'
import { normalizeRoutePath, splitPath } from 'vuepress/shared'

// the route table of a site, the core resolves the page forms of a link
const pageMeta: Record<string, { icon: string; title: string }> = {
  '/': { icon: 'lucide:home', title: 'Home' },
  '/bar/': { icon: 'lucide:package', title: 'Bar' },
  '/bar/baz.html': { icon: 'lucide:file', title: 'Baz' },
  '/guide/': { icon: 'lucide:book', title: 'Guide' },
  '/guide/install.html': { icon: 'lucide:download', title: 'Install' },
  '/plugins/development/active-header-links.html': {
    icon: 'lucide:link-2',
    title: 'active-header-links',
  },
  '/plugins/development/git.html': { icon: 'la:git-alt', title: 'git' },
}

// `resolveRoute` is generic, so the mock is cast to its type
const resolveRoute = ((link: string) => {
  const { hashAndQueries, pathname } = splitPath(link)
  const path = `${normalizeRoutePath(pathname)}${hashAndQueries}`
  const routePath = normalizeRoutePath(pathname)
  const meta = pageMeta[routePath]

  return meta
    ? { notFound: false, meta, path }
    : { notFound: true, meta: {}, path }
}) as typeof resolveRouteType

vi.mock(import('vuepress/client'), () => ({ resolveRoute }))

// the structure sidebar is generated from the file structure at build time,
// the other helpers are kept as is
vi.mock(import('@vuepress/theme-helper/client'), async (importOriginal) => ({
  ...(await importOriginal()),
  getSidebarStructure: <T>(scope: string): T[] =>
    [{ link: scope, text: scope }] as T[],
}))

const { getSidebar, resolveSidebarData } =
  await import('../../src/client/utils/sidebar.js')
const { hasActiveLink, isExternal } =
  await import('../../src/client/utils/links.js')

describe(resolveSidebarData, () => {
  it('should resolve the text and the icon from the page meta', () => {
    expect(
      resolveSidebarData([{ link: '/plugins/development/git.html' }]),
    ).toStrictEqual([
      {
        icon: 'la:git-alt',
        link: '/plugins/development/git.html',
        text: 'git',
      },
    ])
  })

  it('should keep the text and the icon defined by the item', () => {
    expect(
      resolveSidebarData([
        {
          icon: 'custom-icon',
          link: '/plugins/development/git.html',
          text: 'Git',
        },
      ]),
    ).toStrictEqual([
      {
        icon: 'custom-icon',
        link: '/plugins/development/git.html',
        text: 'Git',
      },
    ])
  })

  it('should resolve the nested items', () => {
    expect(
      resolveSidebarData([
        {
          text: 'Development',
          items: [{ link: '/plugins/development/active-header-links.html' }],
        },
      ]),
    ).toStrictEqual([
      {
        text: 'Development',
        items: [
          {
            icon: 'lucide:link-2',
            link: '/plugins/development/active-header-links.html',
            text: 'active-header-links',
          },
        ],
      },
    ])
  })

  it('should not resolve the external links', () => {
    const externalLink = 'https://vuepress.vuejs.org/'

    expect(isExternal(externalLink)).toBe(true)
    expect(resolveSidebarData([{ link: externalLink }])).toStrictEqual([
      { link: externalLink },
    ])
  })

  it('should keep the hash and query links unchanged', () => {
    expect(
      resolveSidebarData([{ link: '#install' }, { link: '?from=sidebar' }]),
    ).toStrictEqual([{ link: '#install' }, { link: '?from=sidebar' }])
  })

  it('should resolve the directory index links to the directory route', () => {
    expect(
      resolveSidebarData([
        { link: '/bar/README.md' },
        { link: '/bar/index.md' },
        { link: '/bar/index.html' },
        { link: '/bar/' },
      ]).map((item) => item.link),
    ).toStrictEqual(['/bar/', '/bar/', '/bar/', '/bar/'])
  })

  it('should resolve the root index links to the root route', () => {
    expect(
      resolveSidebarData([{ link: '/README.md' }, { link: '/index.md' }]).map(
        (item) => item.link,
      ),
    ).toStrictEqual(['/', '/'])
  })

  it('should resolve the markdown and extension-less links to their route', () => {
    expect(
      resolveSidebarData([
        { link: '/bar/baz.md' },
        { link: '/bar/baz' },
        { link: '/guide/?from=sidebar' },
      ]).map((item) => item.link),
    ).toStrictEqual(['/bar/baz.html', '/bar/baz.html', '/guide/?from=sidebar'])
  })

  it('should keep the link and fall back the text when the route is missing', () => {
    expect(resolveSidebarData([{ link: '/missing.md' }])).toStrictEqual([
      { link: '/missing.html', text: '/missing.html' },
    ])
  })
})

describe(getSidebar, () => {
  it('should decode a percent-encoded route path', () => {
    expect(
      getSidebar(
        { '/中文/': [{ link: '/中文/install.html', text: '安装' }] },
        '/%E4%B8%AD%E6%96%87/install.html',
        '/',
      ),
    ).toStrictEqual([{ link: '/中文/install.html', text: '安装' }])
  })

  it('should resolve the structure items of an array sidebar', () => {
    expect(
      getSidebar(
        [
          { link: 'features/', text: 'Features' },
          { text: 'API', base: 'api/', items: 'structure' },
        ],
        '/plugins/',
        '/',
      ),
    ).toStrictEqual([
      { link: 'features/', text: 'Features' },
      { text: 'API', base: 'api/', items: [{ link: '/api/', text: '/api/' }] },
    ])
  })

  it('should resolve the nested structure items with the group base', () => {
    expect(
      getSidebar(
        [
          {
            text: 'Guide',
            base: '/guide/',
            items: [
              { text: 'API', base: 'api/', items: 'structure' as never },
              { link: '/guide/install.html' },
            ],
          },
        ],
        '/guide/install.html',
        '/',
      ),
    ).toStrictEqual([
      {
        text: 'Guide',
        base: '/guide/',
        items: [
          {
            text: 'API',
            base: 'api/',
            items: [{ link: '/guide/api/', text: '/guide/api/' }],
          },
          { link: '/guide/install.html' },
        ],
      },
    ])
  })

  it('should generate the structure sidebar for the object value scope', () => {
    expect(
      getSidebar(
        { '/guide/': { base: '/guide/', items: 'structure' } } as never,
        '/guide/install.html',
      ),
    ).toStrictEqual([{ link: '/guide/', text: '/guide/' }])
  })

  it('should resolve a relative group base of a matched scope', () => {
    expect(
      getSidebar(
        { '/guide/': { base: 'api/', items: 'structure' } } as never,
        '/guide/install.html',
        '/',
      ),
    ).toStrictEqual([{ link: '/guide/api/', text: '/guide/api/' }])

    expect(
      getSidebar(
        {
          '/guide/': {
            base: 'api/',
            items: [
              { text: 'Nested', base: 'v2/', items: 'structure' as never },
            ],
          },
        },
        '/guide/install.html',
        '/',
      ),
    ).toStrictEqual([
      {
        text: 'Nested',
        base: 'v2/',
        items: [{ link: '/guide/api/v2/', text: '/guide/api/v2/' }],
      },
    ])
  })

  it('should disable the sidebar of a matched scope with `false`', () => {
    expect(
      getSidebar({ '/config/': false }, 'config/index.html', '/'),
    ).toStrictEqual([])
  })
})

describe(hasActiveLink, () => {
  it('should match the links of the items exactly by default', () => {
    expect(hasActiveLink('guide/install.html', '', { link: '/guide/' })).toBe(
      false,
    )
    expect(hasActiveLink('guide/', '', { link: '/guide/' })).toBe(true)
  })

  it('should match the pages under the link with `exact: false`', () => {
    expect(
      hasActiveLink('guide/install.html', '', {
        link: '/guide/',
        exact: false,
      }),
    ).toBe(true)
  })
})
