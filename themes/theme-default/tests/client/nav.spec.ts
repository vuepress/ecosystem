import { describe, expect, it, vi } from 'vitest'
import type { resolveRoute as resolveRouteType } from 'vuepress/client'
import { normalizeRoutePath, splitPath } from 'vuepress/shared'

import type { NavItemWithLink } from '../../src/shared/types.js'

// the route table of a site, the core resolves the page forms of a link
const pageMeta: Record<string, { icon: string; title: string }> = {
  '/': { icon: 'lucide:home', title: 'Home' },
  '/bar/': { icon: 'lucide:package', title: 'Bar' },
  '/bar/baz.html': { icon: 'lucide:file', title: 'Baz' },
  '/guide/': { icon: 'lucide:book', title: 'Guide' },
  '/plugins/features/': {
    icon: 'lucide:sparkles',
    title: 'Common Features',
  },
  '/plugins/markdown/': { icon: 'lucide:scroll-text', title: 'Markdown' },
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

const { resolveNavData } =
  await import('../../src/client/theme-default/support/nav.js')

describe(resolveNavData, () => {
  it('should resolve the text and the icon from the page meta', () => {
    expect(resolveNavData([{ link: '/plugins/features/' }])).toStrictEqual([
      {
        icon: 'lucide:sparkles',
        link: '/plugins/features/',
        text: 'Common Features',
      },
    ])
  })

  it('should keep the text and the icon defined by the item', () => {
    expect(
      resolveNavData([
        {
          icon: 'custom-icon',
          link: '/plugins/features/',
          text: 'Features',
        },
      ]),
    ).toStrictEqual([
      {
        icon: 'custom-icon',
        link: '/plugins/features/',
        text: 'Features',
      },
    ])
  })

  it('should resolve the nested items', () => {
    expect(
      resolveNavData([
        {
          text: 'Plugins',
          items: [{ link: '/plugins/markdown/' }],
        },
      ]),
    ).toStrictEqual([
      {
        text: 'Plugins',
        items: [
          {
            icon: 'lucide:scroll-text',
            link: '/plugins/markdown/',
            text: 'Markdown',
          },
        ],
      },
    ])
  })

  it('should not resolve the external links', () => {
    const externalLink = 'https://vuepress.vuejs.org/'

    expect(resolveNavData([{ link: externalLink }])).toStrictEqual([
      { link: externalLink },
    ])
  })

  it('should keep the hash and query links unchanged', () => {
    expect(
      resolveNavData([{ link: '#install' }, { link: '?from=navbar' }]),
    ).toStrictEqual([{ link: '#install' }, { link: '?from=navbar' }])
  })

  it('should resolve the directory index links to the directory route', () => {
    expect(
      (
        resolveNavData([
          { link: '/bar/README.md' },
          { link: '/bar/index.md' },
          { link: '/bar/index.html' },
          { link: '/bar/' },
        ]) as NavItemWithLink[]
      ).map((item) => item.link),
    ).toStrictEqual(['/bar/', '/bar/', '/bar/', '/bar/'])
  })

  it('should resolve the root index links to the root route', () => {
    expect(
      (
        resolveNavData([
          { link: '/README.md' },
          { link: '/index.md' },
        ]) as NavItemWithLink[]
      ).map((item) => item.link),
    ).toStrictEqual(['/', '/'])
  })

  it('should resolve the markdown and extension-less links to their route', () => {
    expect(
      (
        resolveNavData([
          { link: '/bar/baz.md' },
          { link: '/bar/baz' },
          { link: '/guide/?from=navbar' },
        ]) as NavItemWithLink[]
      ).map((item) => item.link),
    ).toStrictEqual(['/bar/baz.html', '/bar/baz.html', '/guide/?from=navbar'])
  })

  it('should keep the link and fall back the text when the route is missing', () => {
    expect(resolveNavData([{ link: '/missing.md' }])).toStrictEqual([
      { link: '/missing.html', text: '/missing.html' },
    ])
  })
})
