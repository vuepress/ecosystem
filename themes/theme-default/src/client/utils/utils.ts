import { withBase } from 'vuepress/client'

import { treatAsHtml } from './html.js'
import { isExternal } from './links.js'

export { throttleAndDebounce, uniqBy } from '@vuepress/helper/client'

/**
 * Check whether a link points outside of the site
 *
 * 判断链接是否指向站点外部
 *
 * @param href - The link to check / 要检查的链接
 * @param target - The target of the link / 链接的打开方式
 * @param external - Explicit external flag, takes precedence / 显式的外部标记，优先级最高
 * @returns Whether the link is external / 链接是否指向站点外部
 */
export const isLinkExternal = (
  href?: string,
  target?: string,
  external?: boolean,
): boolean => {
  if (external !== undefined) return external

  return (!!href && isExternal(href)) || target === '_blank'
}

/**
 * Normalize a link to the route path of its page
 *
 * A link pointing to a page is rewritten to its `.html` path so that the client
 * router handles it, then prefixed with the site base. Links to assets, hash
 * links and external links are kept as is.
 *
 * 将链接归一化为页面的路由路径
 *
 * 指向页面的链接会被改写为 `.html` 路径，以便客户端路由处理，然后加上站点 base。指向资源的链接、hash 链接与外部链接保持原样。
 *
 * @param url - The link to normalize / 要归一化的链接
 * @returns The normalized link / 归一化后的链接
 */
export const normalizeLink = (url: string): string => {
  const { pathname, search, hash, protocol } = new URL(url, 'http://a.com')

  if (
    isExternal(url) ||
    url.startsWith('#') ||
    !protocol.startsWith('http') ||
    !treatAsHtml(pathname)
  )
    return url
  const normalizedPath =
    pathname.endsWith('/') || pathname.endsWith('.html')
      ? url
      : url.replace(
          /(?:(^\.+)\/)?.*$/,
          `$1${pathname.replace(/\.md$/, '.html')}${search}${hash}`,
        )

  return withBase(normalizedPath)
}
