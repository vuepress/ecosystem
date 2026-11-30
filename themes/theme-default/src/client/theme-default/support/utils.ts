import { useSiteData, withBase } from 'vuepress/client'

import { CLEAN_URLS } from '../../composables/useRuntimeBase.js'
import { isExternal, isRelativeBase, treatAsHtml } from '../shared.js'

export function throttleAndDebounce(fn: () => void, delay: number): () => void {
  let timeoutId: number
  let called = false

  return () => {
    if (timeoutId) clearTimeout(timeoutId)

    if (!called) {
      fn()
      ;(called = true) && window.setTimeout(() => (called = false), delay)
    } else timeoutId = window.setTimeout(fn, delay)
  }
}

export function ensureStartingSlash(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}

export function isLinkExternal(
  href?: string,
  target?: string,
  external?: boolean,
): boolean {
  if (external !== undefined) {
    return external
  }

  return (!!href && isExternal(href)) || target === '_blank'
}

export function normalizeLink(url: string): string {
  const { pathname, search, hash, protocol } = new URL(url, 'http://a.com')

  if (
    isExternal(url) ||
    url.startsWith('#') ||
    !protocol.startsWith('http') ||
    !treatAsHtml(pathname)
  )
    return url

  const site = useSiteData()

  let normalizedPath =
    pathname.endsWith('/') || pathname.endsWith('.html')
      ? url
      : url.replace(
          /(?:(^\.+)\/)?.*$/,
          `$1${pathname.replace(
            /(\.md)?$/,
            CLEAN_URLS ? '' : '.html',
          )}${search}${hash}`,
        )

  if (isRelativeBase(site.value.base) && !CLEAN_URLS) {
    const pathPart = normalizedPath.replace(/[?#].*$/, '')
    if (pathPart.endsWith('/')) {
      normalizedPath =
        pathPart + 'index.html' + normalizedPath.slice(pathPart.length)
    }
  }

  return withBase(normalizedPath)
}

// the directory index forms that a route path can be written as
const ROUTE_INDEX_RE = /(^|\/)(?:README|index)\.(?:md|html)$/i
const MARKDOWN_EXT_RE = /\.md$/i

/**
 * Normalize a page link to the route path it points to
 *
 * Directory index forms (`README.md`, `index.md`, `README.html` and
 * `index.html`) are resolved to the route of the directory, and an ordinary
 * Markdown page is resolved to the generated route. External links, hash links
 * and links with a query string are kept as they are, and relative links stay
 * relative.
 *
 * 将页面链接归一化为它指向的路由路径
 *
 * 目录索引形式（`README.md`、`index.md`、`README.html` 和 `index.html`）会解析为目录的路由，普通
 * Markdown 页面会解析为生成的路由。 外部链接、哈希链接以及带查询字符串的链接保持不变，相对链接保持相对。
 *
 * @example
 *   normalizeRouteLink('/bar/README.md') // '/bar/'
 *   normalizeRouteLink('/bar/baz.md') // '/bar/baz.html'
 *
 * @param link - The link to normalize / 需要归一化的链接
 * @returns The normalized route path / 归一化后的路由路径
 */
export function normalizeRouteLink(link: string): string {
  if (!link || isExternal(link) || link.startsWith('#') || link.includes('?'))
    return link

  const hashIndex = link.indexOf('#')
  const path = hashIndex === -1 ? link : link.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : link.slice(hashIndex)

  if (path.endsWith('/')) return link

  if (ROUTE_INDEX_RE.test(path)) {
    const indexLink = path.replace(ROUTE_INDEX_RE, '$1')

    // a relative index link points to the index of the current directory
    return (indexLink || './') + hash
  }

  return path.replace(MARKDOWN_EXT_RE, CLEAN_URLS ? '' : '.html') + hash
}

export function uniqBy<T>(array: T[], keyFn: (item: T) => any): T[] {
  const seen = new Set()
  return array.filter((item) => {
    const k = keyFn(item)
    return seen.has(k) ? false : seen.add(k)
  })
}
