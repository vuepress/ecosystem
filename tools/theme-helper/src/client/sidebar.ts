import { ensureEndingSlash, ensureLeadingSlash } from '@vuepress/helper/client'

import { sidebarData } from '@temp/theme-helper/sidebar.js'

import type {
  SidebarStructureData,
  SidebarStructureItem,
} from '../shared/index.js'

export { sidebarData } from '@temp/theme-helper/sidebar.js'

/**
 * Get the sidebar structure items of a route scope
 *
 * The scope is normalized to start and end with a slash, so `/guide` and
 * `guide/` both resolve to `/guide/`.
 *
 * The item shape is defined by the theme which generated the data. The sidebar
 * data only exists when the theme generates it, so the entry lives apart from
 * `@vuepress/theme-helper/client` to keep the client usable without a generated
 * module.
 *
 * 获取路由范围的侧边栏结构条目
 *
 * 范围会被规范化为以斜线开头和结尾，因此 `/guide` 与 `guide/` 都会解析为 `/guide/`。
 *
 * 条目的形状由生成数据的主题定义。侧边栏数据只有在主题生成时才会存在，因此该入口独立于
 * `@vuepress/theme-helper/client`，使得客户端可以在没有生成模块时使用。
 *
 * @example
 *   import { getSidebarStructure } from '@vuepress/theme-helper/client/sidebar'
 *
 *   const items = getSidebarStructure<SidebarItem>('/guide/')
 *
 * @param scope - Route scope / 路由范围
 * @returns The sidebar structure items / 侧边栏结构条目
 */
export const getSidebarStructure = <Item = SidebarStructureItem>(
  scope: string,
): Item[] => {
  const normalizedScope = ensureEndingSlash(ensureLeadingSlash(scope))

  const data = sidebarData as unknown as SidebarStructureData

  return (data[normalizedScope] ?? []) as Item[]
}
