import { ensureEndingSlash } from '@vuepress/helper/client'
import {
  getSidebarStructure,
  resolveAutoLink,
} from '@vuepress/theme-helper/client'

import type { Sidebar, SidebarArray, SidebarItem } from '../shared.js'
import { isExternal, isLinkActive } from '../shared.js'
import { ensureStartingSlash } from './utils.js'

export interface SidebarLink {
  text: string
  link: string
  docFooterText?: string
  rel?: string
  target?: string
}

/**
 * Normalize the route scope of an item to start and end with a slash
 *
 * 将条目的路由范围规范化为以斜线开头和结尾
 *
 * @param base - The `base` of the item, which may be relative to `scope` / 条目的
 *   `base`，可能相对于 `scope`
 * @param scope - The route scope of the parent / 父级的路由范围
 * @returns The normalized route scope / 规范化后的路由范围
 */
const resolveItemScope = (base: string | undefined, scope: string): string =>
  base
    ? ensureEndingSlash(base.startsWith('/') ? base : `${scope}${base}`)
    : scope

/**
 * Get the sidebar generated from the file structure of a route scope
 *
 * 获取根据路由范围的文件结构生成的侧边栏
 *
 * @param scope - The route scope / 路由范围
 * @returns The sidebar items / 侧边栏条目
 */
const resolveStructureSidebar = (scope: string): SidebarItem[] =>
  getSidebarStructure<SidebarItem>(scope)

/**
 * Get the `Sidebar` from sidebar option. This method will ensure to get correct
 * sidebar config from `MultiSideBarConfig` with various path combinations such
 * as matching `guide/` and `/guide/`. If no matching config was found, it will
 * return empty array.
 */
export function getSidebar(
  _sidebar: Sidebar | false | undefined,
  path: string,
  routeLocale = '/',
): SidebarItem[] {
  if (_sidebar === 'structure') return resolveStructureSidebar(routeLocale)
  if (_sidebar === false || _sidebar == null) return []
  if (Array.isArray(_sidebar))
    return resolveStructureItems(_sidebar, routeLocale)

  path = ensureStartingSlash(path)

  const dir = Object.keys(_sidebar)
    .sort((a, b) => {
      return b.split('/').length - a.split('/').length
    })
    .find((dir) => {
      // make sure the multi sidebar key starts with slash too
      return path.startsWith(ensureStartingSlash(dir))
    })

  const dirScope = dir
    ? ensureEndingSlash(dir.startsWith('/') ? dir : `/${dir}`)
    : '/'
  const sidebar = dir ? (_sidebar[dir] ?? []) : []

  if (sidebar === false) return []
  if (sidebar === 'structure') return resolveStructureSidebar(dirScope)
  // the matched scope acts as the base of the structure items, the links of
  // the items are already resolved by the node side
  if (Array.isArray(sidebar)) return resolveStructureItems(sidebar, dirScope)

  // the base of the object value is relative to the matched scope, the same
  // way the node side resolves the links of its items
  const itemScope = resolveItemScope(sidebar.base, dirScope)

  // tolerate `{ items: 'structure' }`, which is not part of the public types
  // but may come from a hand written config
  if ((sidebar.items as unknown) === 'structure')
    return resolveStructureSidebar(itemScope)

  return resolveStructureItems(sidebar.items, itemScope)
}

/** Get or generate sidebar group from the given sidebar items. */
export function getSidebarGroups(sidebar: SidebarItem[]): SidebarItem[] {
  const groups: SidebarItem[] = []

  let lastGroupIndex: number = 0

  for (const item of sidebar) {
    if (item.items) {
      lastGroupIndex = groups.push(item)
      continue
    }

    let group = groups[lastGroupIndex]

    if (!group) {
      group = { items: [] }
      groups.push(group)
    }

    group.items?.push(item)
  }

  return groups
}

export function getFlatSideBarLinks(sidebar: SidebarItem[]): SidebarLink[] {
  const links: SidebarLink[] = []

  function recursivelyExtractLinks(items: SidebarItem[]) {
    for (const item of items) {
      if (item.text && item.link) {
        links.push({
          text: item.text,
          link: item.link,
          docFooterText: item.docFooterText,
          rel: item.rel,
          target: item.target,
        })
      }

      if (item.items) {
        recursivelyExtractLinks(item.items)
      }
    }
  }

  recursivelyExtractLinks(sidebar)

  return links
}

/** Check if the given sidebar item contains any active link. */
export function hasActiveLink(
  path: string,
  hash: string,
  items: SidebarItem | SidebarItem[],
  skipHashCheck = false,
): boolean {
  if (Array.isArray(items)) {
    return items.some((item) => hasActiveLink(path, hash, item, skipHashCheck))
  }
  if (
    items.link &&
    isLinkActive(path, hash, items.link, {
      activeMatch: items.activeMatch,
      // sidebar links are exact by default, sub paths are active only when
      // `exact: false` is set explicitly
      exact: items.exact ?? true,
      skipHashCheck,
    })
  ) {
    return true
  }
  if (items.items) {
    return hasActiveLink(path, hash, items.items, skipHashCheck)
  }
  return false
}

/**
 * Resolve the nested `items: 'structure'` of the sidebar items
 *
 * The links of the items are already resolved against their scope by the node
 * side, only the structure scopes are resolved here.
 *
 * 解析侧边栏条目中嵌套的 `items: 'structure'`
 *
 * 条目的链接已由 Node.js 侧根据其作用域解析，这里只解析结构作用域。
 *
 * @param items - The sidebar items / 侧边栏条目
 * @param scope - The route scope of the items / 条目的路由范围
 * @returns The sidebar items with the structure resolved / 已解析结构的侧边栏条目
 */
const resolveStructureItems = (
  items: SidebarArray,
  scope = '/',
): SidebarItem[] =>
  items.map((_item) => {
    const itemScope = resolveItemScope(_item.base, scope)

    if ('items' in _item && _item.items === 'structure') {
      const { items: _children, ...item } = _item

      return { ...item, items: resolveStructureSidebar(itemScope) }
    }

    return _item.items
      ? { ..._item, items: resolveStructureItems(_item.items, itemScope) }
      : _item
  })

/**
 * Resolve the text and icon of the sidebar items from the page meta.
 *
 * The link of a sidebar item points to a page, whose title and icon live in the
 * route meta. The route table resolves the page forms of the link, so a link
 * written as `README.md`, `index.md`, `*.md` or without an extension points to
 * the real route. Items that already define the text or the icon keep them.
 *
 * 从页面元信息解析侧边栏条目的文本和图标。
 *
 * 侧边栏条目的链接指向一个页面，页面标题和图标保存在路由元信息中。路由表会解析链接的页面形式，因此写成
 * `README.md`、`index.md`、`*.md` 或不带扩展名的链接会指向真实路由。 已经定义了文本或图标的条目保持不变。
 *
 * @param items - The sidebar items / 侧边栏条目
 * @returns The resolved sidebar items / 解析后的侧边栏条目
 */
export const resolveSidebarData = (items: SidebarItem[]): SidebarItem[] =>
  items.map((item) => {
    const children = item.items?.length
      ? { items: resolveSidebarData(item.items) }
      : {}

    if (
      item.link === undefined ||
      isExternal(item.link) ||
      // hash-only links do not point to a page
      item.link.startsWith('#') ||
      item.link.startsWith('?')
    )
      return { ...item, ...children }

    const { icon, link, notFound, text } = resolveAutoLink(item.link)

    if (notFound)
      // keep the item visible when the page metadata is missing, the link is
      // the only information left (the classic theme did the same)
      return { ...item, ...children, link, text: item.text ?? link }

    return {
      ...item,
      ...children,
      link,
      ...(!item.text && text ? { text } : {}),
      ...(!item.icon && icon ? { icon } : {}),
    }
  })
