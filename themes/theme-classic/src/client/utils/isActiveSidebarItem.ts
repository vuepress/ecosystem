import { isLinkActive } from '@vuepress/theme-helper/shared'
import type { RouteLocationNormalizedLoaded } from 'vuepress/client'

import type { SidebarItem } from '../typings.js'

/**
 * Whether the sidebar item is active for the route
 *
 * It delegates the link matching to `@vuepress/theme-helper/shared`, so the
 * classic theme shares the `activeMatch` and the hash handling with the default
 * theme. The sidebar keeps the strict matching, a page only activates its own
 * item unless the item sets `exact: false`.
 *
 * 侧边栏条目是否对当前路由激活
 *
 * 链接匹配交给 `@vuepress/theme-helper/shared`，因此经典主题与默认主题共享 `activeMatch` 与 hash
 * 处理。侧边栏保持严格匹配，页面只会激活自己的条目，除非条目设置了 `exact: false`。
 *
 * @example
 *   import { useRoute } from 'vuepress/client'
 *   import { isActiveSidebarItem } from '@vuepress/theme-classic/client'
 *
 *   const active = isActiveSidebarItem(
 *     { text: 'Guide', link: '/guide/' },
 *     useRoute(),
 *   )
 *
 * @param item - Sidebar item / 侧边栏条目
 * @param route - Current route / 当前路由
 * @returns Whether the item is active / 条目是否激活
 */
export const isActiveSidebarItem = (
  item: SidebarItem,
  route: RouteLocationNormalizedLoaded,
): boolean => {
  if (
    item.link &&
    isLinkActive(route.path, route.hash, item.link, {
      // the sidebar is strict by default, the helper defaults to loose
      // matching when `exact` is omitted
      exact: ('exact' in item ? item.exact : undefined) ?? true,
      activeMatch: 'activeMatch' in item ? item.activeMatch : undefined,
    })
  )
    return true

  if ('children' in item)
    return item.children.some((child) => isActiveSidebarItem(child, route))

  return false
}
