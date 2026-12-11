import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { resolveRoute, useRoutePath } from 'vuepress/client'
import { isPlainObject, isString } from 'vuepress/shared'

import { resolveAutoLink } from '@theme/resolveAutoLink'
import { resolveLinkItem } from '@theme/resolveLinkItem'
import { useData } from '@theme/useData'
import { useSidebarItems } from '@theme/useSidebarItems'

import type { AutoLinkOptions } from '../../shared/index.js'
import type { SidebarItem } from '../typings.js'

const resolveFromFrontmatterConfig = (
  config: AutoLinkOptions | string | false | undefined,
  currentPath: string,
): AutoLinkOptions | false | null => {
  if (config === false) return false

  if (isString(config)) return resolveAutoLink(config, currentPath)

  if (isPlainObject(config)) {
    return resolveLinkItem(
      config,
      resolveAutoLink(config.link, currentPath).link,
    )
  }

  return null
}
/**
 * Resolve `prev` or `next` config from sidebar items
 *
 * @param sidebarItems - Sidebar items / 侧边栏配置项
 * @param currentPath - Current route path / 当前路由路径
 * @param offset - The offset to find the target link, -1 for `prev` and 1 for
 *   `next` / 查找目标链接的偏移量，-1 表示查找 `prev`，1 表示查找 `next`
 * @returns Resolved link or null if not found
 */
const resolveFromSidebarItems = (
  sidebarItems: SidebarItem[],
  currentPath: string,
  offset: number,
): AutoLinkOptions | null => {
  const linkIndex = sidebarItems.findIndex((item) => item.link === currentPath)

  if (linkIndex !== -1) {
    const targetItem = sidebarItems[linkIndex + offset] as
      | SidebarItem
      | undefined

    if (!targetItem) return null

    if (targetItem.link) return targetItem as AutoLinkOptions

    if ('prefix' in targetItem && !resolveRoute(targetItem.prefix!).notFound) {
      return {
        ...targetItem,
        link: targetItem.prefix!,
      }
    }

    return null
  }

  for (const item of sidebarItems) {
    if ('children' in item) {
      const childResult = resolveFromSidebarItems(
        item.children,
        currentPath,
        offset,
      )

      if (childResult) return childResult
    }
  }

  const prefixIndex = sidebarItems.findIndex(
    (item) => 'prefix' in item && item.prefix === currentPath,
  )

  if (prefixIndex !== -1) {
    const targetItem = sidebarItems[prefixIndex + offset] as
      | SidebarItem
      | undefined

    if (!targetItem) return null

    if (targetItem.link) return targetItem as AutoLinkOptions

    if ('prefix' in targetItem && !resolveRoute(targetItem.prefix!).notFound) {
      return {
        ...targetItem,
        link: targetItem.prefix!,
      }
    }

    return null
  }

  return null
}

/**
 * The previous and the next links of the current page
 *
 * 当前页面的上一页与下一页链接
 */
interface RelatedLinks {
  /**
   * Previous link of the page
   *
   * 页面的上一页链接
   */
  prevLink: ComputedRef<AutoLinkOptions | null>

  /**
   * Next link of the page
   *
   * 页面的下一页链接
   */
  nextLink: ComputedRef<AutoLinkOptions | null>
}

/**
 * Resolve the previous and the next links of the current page
 *
 * The frontmatter takes precedence over the locale config, and the locale
 * config takes precedence over the sidebar order.
 *
 * 解析当前页面的上一页与下一页链接
 *
 * Frontmatter 优先于语言配置，语言配置优先于侧边栏顺序。
 *
 * @example
 *   import { useRelatedLinks } from '@vuepress/theme-classic/client'
 *
 *   const { prevLink, nextLink } = useRelatedLinks()
 *
 * @returns The related links of the page / 页面的相关链接
 */
export const useRelatedLinks = (): RelatedLinks => {
  const { frontmatter, themeLocale } = useData()
  const sidebarItems = useSidebarItems()
  const routePath = useRoutePath()

  const prevLink = computed(() => {
    const prevConfig = resolveFromFrontmatterConfig(
      frontmatter.value.prev,
      routePath.value,
    )

    return prevConfig === false
      ? null
      : (prevConfig ??
          (themeLocale.value.prev === false
            ? null
            : resolveFromSidebarItems(sidebarItems.value, routePath.value, -1)))
  })

  const nextLink = computed(() => {
    const nextConfig = resolveFromFrontmatterConfig(
      frontmatter.value.next,
      routePath.value,
    )

    return nextConfig === false
      ? null
      : (nextConfig ??
          (themeLocale.value.next === false
            ? null
            : resolveFromSidebarItems(sidebarItems.value, routePath.value, 1)))
  })

  return {
    prevLink,
    nextLink,
  }
}
