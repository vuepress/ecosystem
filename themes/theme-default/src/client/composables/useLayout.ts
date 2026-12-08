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
    deep: true,
    flush: 'sync',
  })

  onContentUpdated(() => {
    headers.value = getHeaders(frontmatter.value.outline ?? theme.value.outline)
    updateSidebar()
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
