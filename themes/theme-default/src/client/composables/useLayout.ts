import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { createSharedComposable, useMediaQuery } from '@vueuse/core'
import {
  computed,
  shallowReadonly,
  shallowRef,
  watch,
  type ComputedRef,
  type InjectionKey,
} from 'vue'
import {
  onContentUpdated,
  usePageData,
  useRoute,
  useRouteLocale,
  useRoutePath,
} from 'vuepress/client'

import type {
  ThemeConfig,
  ThemeLayout,
  OutlineItem,
  Sidebar,
  SidebarItem,
} from '../../shared/index.js'
import {
  getSidebar,
  getSidebarGroups,
  resolveSidebarData,
} from '../utils/index.js'
import { getHeaders } from './useActiveAnchor.js'
import { useCloseSidebarOnEscape } from './useSidebarControl.js'
import { usePageType, useThemePageFrontmatter } from './useThemePageData.js'

const headers = shallowRef<OutlineItem[]>([])
const sidebar = shallowRef<SidebarItem[]>([])
// creating a shared composable at module scope only creates the function: the
// media query and its listener are created by the first consumer and disposed
// with the last one, which keeps importing this module free of side effects
const useSharedIsDesktop = createSharedComposable(() =>
  useMediaQuery('(min-width: 60rem)'),
)

/**
 * Get the layout state of the current page
 *
 * The state includes whether the page is the home page, its sidebar items and
 * groups, whether it has a sidebar, whether the sidebar is enabled, whether it
 * has an aside, whether the aside is placed on the left, the outline headers of
 * the page, and whether the page has a local nav.
 *
 * 获取当前页面的布局状态
 *
 * 状态包括页面是否为主页、页面的侧边栏条目与分组、是否有侧边栏、侧边栏是否启用、是否有侧边区域、侧边区域是否在左侧、页面的大纲标题，以及页面是否有本地导航。
 *
 * @example
 *   import { useLayout } from '@vuepress/theme-default/client'
 *
 *   const layout = useLayout()
 *
 *   console.log(layout.hasSidebar.value)
 *
 * @returns The layout state of the current page / 当前页面的布局状态
 */
export const useLayout = (): ThemeLayout => {
  const isDesktop = useSharedIsDesktop()
  const frontmatter = useThemePageFrontmatter()
  const theme = useThemeLocaleData<ThemeConfig>()
  const pageType = usePageType()
  const isHome = computed(() => pageType.value === 'home')
  const hasSidebar = computed(() => {
    return sidebar.value.length > 0 && !isHome.value
  })
  const isSidebarEnabled = computed(() => hasSidebar.value && isDesktop.value)
  const sidebarGroups = computed(() => {
    return hasSidebar.value ? getSidebarGroups(sidebar.value) : []
  })
  const hasAside = computed(() => {
    if (isHome.value) return false
    if (frontmatter.value.aside != null) return Boolean(frontmatter.value.aside)
    return theme.value.aside !== false
  })
  const leftAside = computed(() => {
    if (!hasAside.value) return false
    return frontmatter.value.aside == null
      ? theme.value.aside === 'left'
      : frontmatter.value.aside === 'left'
  })
  const hasLocalNav = computed(() => {
    return headers.value.length > 0
  })

  return {
    isHome,
    sidebar: shallowReadonly(sidebar),
    sidebarGroups,
    hasSidebar,
    isSidebarEnabled,
    hasAside,
    leftAside,
    headers: shallowReadonly(headers),
    hasLocalNav,
  }
}

interface RegisterWatchersOptions {
  closeSidebar: () => void
}

export const registerWatchers = ({ closeSidebar }: RegisterWatchersOptions) => {
  const frontmatter = useThemePageFrontmatter()
  const theme = useThemeLocaleData<ThemeConfig>()
  const routePath = useRoutePath()
  const page = usePageData()
  const routeLocale = useRouteLocale()
  // the frontmatter sidebar is normalized at build time, but the frontmatter
  // type keeps the input shape to accept the classic theme syntax
  const sidebarConfig = computed<Sidebar | false>(
    () =>
      (frontmatter.value.sidebar as Sidebar | false | undefined) ??
      theme.value.sidebar ??
      false,
  )

  const updateSidebar = (): void => {
    const newSidebar =
      sidebarConfig.value === false
        ? []
        : resolveSidebarData(
            getSidebar(sidebarConfig.value, routePath.value, routeLocale.value),
          )

    if (JSON.stringify(newSidebar) !== JSON.stringify(sidebar.value))
      sidebar.value = newSidebar
  }

  watch([sidebarConfig, routePath, () => page.value.title], updateSidebar, {
    immediate: true,
    flush: 'sync',
  })

  onContentUpdated(() => {
    headers.value = getHeaders(frontmatter.value.outline ?? theme.value.outline)
  })
  const route = useRoute()
  watch(() => route.path, closeSidebar)

  const isDesktop = useSharedIsDesktop()
  watch(isDesktop, closeSidebar)
  useCloseSidebarOnEscape(closeSidebar)
}

export interface LayoutInfo {
  heroImageSlotExists: ComputedRef<boolean>
}

export const layoutInfoInjectionKey: InjectionKey<LayoutInfo> =
  Symbol('layout-info')
