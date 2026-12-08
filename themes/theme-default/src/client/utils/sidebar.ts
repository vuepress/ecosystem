import { ensureLeadingSlash } from '@vuepress/helper/client'
import {
  resolveAutoLink,
  resolveDirectoryScope,
  resolveGroupScope,
} from '@vuepress/theme-helper/client'
import { getSidebarStructure } from '@vuepress/theme-helper/client/sidebar'

import type { Sidebar, SidebarArray, SidebarItem } from '../../shared/index.js'
import { isExternal, tryDecodePath } from './links.js'

export interface SidebarLink {
  text: string
  link: string
  docFooterText?: string
  rel?: string
  target?: string
}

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
 * Get the resolved sidebar items from the sidebar option
 *
 * The method resolves the `'structure'` sidebar and the structure items from
 * the route locale or the matched directory scope. For a multi sidebar config,
 * it matches the config key against the route path with both `guide/` and
 * `/guide/` forms, and returns an empty array when nothing matches.
 *
 * 从侧边栏配置中获取解析后的侧边栏条目
 *
 * 该方法会根据路由语言或匹配到的目录范围解析 `'structure'` 侧边栏与结构条目。对于多侧边栏配置，它会用 `guide/` 与
 * `/guide/` 两种形式将配置键与路由路径匹配，未匹配到时返回空数组。
 *
 * @default '/'
 * @param _sidebar - The sidebar option / 侧边栏配置
 * @param path - The current route path / 当前路由路径
 * @param routeLocale - The route locale path / 路由语言路径
 * @returns The resolved sidebar items / 解析后的侧边栏条目
 */
export const getSidebar = (
  _sidebar: Sidebar | false | undefined,
  path: string,
  routeLocale = '/',
): SidebarItem[] => {
  if (_sidebar === 'structure') return resolveStructureSidebar(routeLocale)
  if (_sidebar === false || _sidebar == null) return []
  if (Array.isArray(_sidebar))
    return resolveStructureItems(_sidebar, routeLocale)

  // the route path of a hard refresh is percent-encoded, while the sidebar
  // keys of a non-ASCII directory are not
  const normalizedPath = tryDecodePath(ensureLeadingSlash(path))
  const dir = Object.keys(_sidebar)
    .sort((a, b) => {
      return b.split('/').length - a.split('/').length
    })
    .find((dir) => {
      // make sure the multi sidebar key starts with slash too
      return normalizedPath.startsWith(ensureLeadingSlash(dir))
    })

  const dirScope = resolveDirectoryScope(dir ?? '/')
  const sidebar = dir ? (_sidebar[dir] ?? []) : []

  if (sidebar === false) return []
  if (sidebar === 'structure') return resolveStructureSidebar(dirScope)
  // the matched scope acts as the base of the structure items, the links of
  // the items are already resolved by the node side
  if (Array.isArray(sidebar)) return resolveStructureItems(sidebar, dirScope)
  // the base of the object value is relative to the matched scope, the same
  // way the node side resolves the links of its items
  const itemScope = resolveGroupScope(sidebar.base ?? '', dirScope)
  // tolerate `{ items: 'structure' }`, which is not part of the public types
  // but may come from a hand written config
  if ((sidebar.items as unknown) === 'structure')
    return resolveStructureSidebar(itemScope)

  return resolveStructureItems(sidebar.items, itemScope)
}

/**
 * Get the sidebar groups from the given sidebar items
 *
 * A top-level item with children becomes a group, while the consecutive
 * top-level links are collected into a generated group without a text. The
 * links are never merged into a preceding group, so every run of consecutive
 * links outside a group gets its own anonymous group.
 *
 * 从给定的侧边栏条目中获取侧边栏分组
 *
 * 带子项的顶层条目会成为一个分组，而连续的顶层链接会被收集到一个没有文本的生成分组中。链接不会被并入前面的分组，因此每组位于分组之外的连续链接都会得到一个独立的匿名分组。
 *
 * @param sidebar - The sidebar items / 侧边栏条目
 * @returns The sidebar groups / 侧边栏分组
 */
export const getSidebarGroups = (sidebar: SidebarItem[]): SidebarItem[] => {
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

/**
 * Get all links of the given sidebar items as a flat list
 *
 * The links of the nested items are collected recursively. An item is included
 * only when it defines both the text and the link, so the items that are
 * missing either of them are skipped.
 *
 * 将给定侧边栏条目中的所有链接展平为列表
 *
 * 嵌套条目的链接会被递归收集。只有同时定义了文本与链接的条目会被包含，缺少文本或链接的条目会被跳过。
 *
 * @param sidebar - The sidebar items / 侧边栏条目
 * @returns The flat list of the sidebar links / 展平后的侧边栏链接列表
 */
export const getFlatSideBarLinks = (sidebar: SidebarItem[]): SidebarLink[] => {
  const links: SidebarLink[] = []

  const recursivelyExtractLinks = (items: SidebarItem[]) => {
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
    const itemScope = resolveGroupScope(_item.base ?? '', scope)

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
