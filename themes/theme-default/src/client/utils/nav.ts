import { resolveAutoLink } from '@vuepress/theme-helper/client'

import type { NavItem, NavItemWithLink } from '../../shared/index.js'
import { isExternal } from './links.js'

/**
 * Resolve the nav items
 *
 * Fills the link, the text and the icon of the items from the page metadata, so
 * a nav item only needs its link. The links of the items are already resolved
 * against their scope by the node side, the route table resolves the page forms
 * of a link, such as `README.md`, `index.md`, `*.md` or a path without an
 * extension.
 *
 * 解析导航栏条目
 *
 * 从页面元数据中补全条目的链接、文本和图标，因此导航栏条目只需要填写链接。 条目的链接已由 Node.js
 * 侧根据其作用域解析，路由表会解析链接的页面形式，如 `README.md`、`index.md`、`*.md` 或不带扩展名的路径。
 *
 * @param items - Nav items / 导航栏条目
 * @returns Resolved nav items / 解析后的导航栏条目
 */
export const resolveNavData = (items: NavItem[]): NavItem[] =>
  items.map((item) => {
    if ('component' in item) return item

    if ('items' in item && item.items)
      return {
        ...item,
        items: resolveNavData(item.items) as NavItemWithLink[],
      }
    const { link } = item

    if (
      typeof link !== 'string' ||
      isExternal(link) ||
      // hash-only links do not point to a page
      link.startsWith('#') ||
      link.startsWith('?')
    )
      return item
    const { icon, link: resolvedLink, notFound, text } = resolveAutoLink(link)

    if (notFound)
      // keep the item visible when the page metadata is missing, the link is
      // the only information left (the classic theme did the same)
      return { ...item, link: resolvedLink, text: item.text ?? resolvedLink }

    return {
      ...item,
      link: resolvedLink,
      ...(!item.text && text ? { text } : {}),
      ...(!item.icon && icon ? { icon } : {}),
    }
  })
