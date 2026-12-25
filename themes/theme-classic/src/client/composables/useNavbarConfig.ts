import { isLinkRelative } from '@vuepress/helper/client'
import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { isString } from 'vuepress/shared'

import { resolveAutoLink } from '@theme/resolveAutoLink'
import { resolveLinkItem } from '@theme/resolveLinkItem'
import { resolvePrefix } from '@theme/resolvePrefix'
import { useData } from '@theme/useData'

import type {
  NavbarGroupOptions,
  NavbarLinkOptions,
} from '../../shared/navbar.js'
import type { NavbarItem, NavbarLinkItem } from '../typings.js'

const resolveNavbarItem = (
  item: NavbarGroupOptions | NavbarLinkOptions,
  prefix = '',
): NavbarItem => {
  if (isString(item)) return resolveAutoLink(resolvePrefix(prefix, item))

  if ('children' in item) {
    return {
      ...item,
      // the link of a group is relative to the scope that contains it, while
      // its children are resolved against the prefix of the group
      ...(item.link && isLinkRelative(item.link)
        ? { link: resolvePrefix(prefix, item.link) }
        : {}),
      children: item.children.map((child) =>
        resolveNavbarItem(child, resolvePrefix(prefix, item.prefix)),
      ),
    }
  }

  if (isLinkRelative(item.link))
    return resolveLinkItem(item, resolvePrefix(prefix, item.link))

  const linkItem: NavbarLinkItem = { ...item, text: item.text || item.link }

  return linkItem
}

/**
 * Resolve the navbar config of the current locale
 *
 * 解析当前语言的导航栏配置
 *
 * @example
 *   import { useNavbarConfig } from '@vuepress/theme-classic/client'
 *
 *   const navbarConfig = useNavbarConfig()
 *
 * @returns Resolved navbar items / 解析后的导航栏条目
 */
export const useNavbarConfig = (): ComputedRef<NavbarItem[]> => {
  const { routeLocale, themeLocale } = useData()

  return computed(() =>
    (themeLocale.value.navbar || []).map((item) =>
      // relative links are resolved against the current route locale, as the
      // navbar config of a locale only contains relative links of that locale
      resolveNavbarItem(item, routeLocale.value),
    ),
  )
}
