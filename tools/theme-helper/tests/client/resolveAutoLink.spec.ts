import { describe, expect, it, vi } from 'vitest'

import { resolveAutoLink } from '../../src/client/index.js'

// the route table of a site, the core resolves the page forms of a link
vi.mock(import('vuepress/client'), async () => {
  const { normalizeRoutePath, splitPath } = await import('vuepress/shared')

  const pageMeta: Record<string, { icon?: string; title?: string }> = {
    '/': { icon: 'lucide:home', title: 'Home' },
    '/bar/': { icon: 'lucide:package', title: 'Bar' },
    '/bar/baz.html': { icon: 'lucide:file', title: 'Baz' },
    '/guide/': { title: 'Guide' },
    '/untitled.html': {},
  }

  const resolveRoute = (
    link: string,
  ): {
    meta: { icon?: string; title?: string }
    notFound: boolean
    path: string
  } => {
    const { hashAndQueries, pathname } = splitPath(link)
    const path = `${normalizeRoutePath(pathname)}${hashAndQueries}`
    const meta = pageMeta[normalizeRoutePath(pathname)]

    return meta
      ? { notFound: false, meta, path }
      : { notFound: true, meta: {}, path }
  }

  return { resolveRoute } as never
})

describe(resolveAutoLink, () => {
  it('should resolve the route of a directory index link', () => {
    expect(resolveAutoLink('/bar/README.md')).toStrictEqual({
      icon: 'lucide:package',
      link: '/bar/',
      notFound: false,
      text: 'Bar',
    })
    expect(resolveAutoLink('/bar/index.md')).toStrictEqual({
      icon: 'lucide:package',
      link: '/bar/',
      notFound: false,
      text: 'Bar',
    })
    expect(resolveAutoLink('/README.md')).toStrictEqual({
      icon: 'lucide:home',
      link: '/',
      notFound: false,
      text: 'Home',
    })
  })

  it('should resolve the route of a markdown or extension-less link', () => {
    expect(resolveAutoLink('/bar/baz.md')).toStrictEqual({
      icon: 'lucide:file',
      link: '/bar/baz.html',
      notFound: false,
      text: 'Baz',
    })
    expect(resolveAutoLink('/bar/baz')).toStrictEqual({
      icon: 'lucide:file',
      link: '/bar/baz.html',
      notFound: false,
      text: 'Baz',
    })
  })

  it('should fall back to the link when the page has no title', () => {
    expect(resolveAutoLink('/untitled.html')).toStrictEqual({
      link: '/untitled.html',
      notFound: false,
      text: '/untitled.html',
    })
  })

  it('should keep the hash and the query of the link', () => {
    expect(resolveAutoLink('/guide/?from=sidebar#install')).toStrictEqual({
      link: '/guide/?from=sidebar#install',
      notFound: false,
      text: 'Guide',
    })
  })

  it('should keep the link when the route is missing', () => {
    expect(resolveAutoLink('/missing.md')).toStrictEqual({
      link: '/missing.html',
      notFound: true,
      text: '/missing.html',
    })
  })
})
