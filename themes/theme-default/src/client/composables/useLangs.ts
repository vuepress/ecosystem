import { ensureLeadingSlash } from '@vuepress/helper/client'
import { computed } from 'vue'
import { useRoute, useRoutes } from 'vuepress/client'

import { tryDecodePath } from '../utils/index.js'
import { CLEAN_URLS } from './useRuntimeBase.js'
import {
  useThemeLocalePath,
  useThemeLocales,
} from './useThemeLocalePath.js'

export interface UseLangsOptions {
  linkToCorrespondingPage?: boolean
}

/**
 * Resolve the locales of the theme and the links between them
 *
 * 解析主题的语言信息及其相互之间的链接
 *
 * @param options - Options of the composable / 组合式函数的选项
 * @returns The current locale and the links to the other locales / 当前语言与其他语言的链接
 */
export const useLangs = (
  { linkToCorrespondingPage = false }: UseLangsOptions = {
    linkToCorrespondingPage: false,
  },
) => {
  const locales = useThemeLocales()
  const localePath = useThemeLocalePath()
  const route = useRoute()
  const routes = useRoutes()
  // the paths of the pages that exist in the site, so that the language
  // switch never links to a missing translation
  const routePaths = computed(
    () => new Set(Object.keys(routes.value).map((path) => tryDecodePath(path))),
  )
  const currentLang = computed(() => ({
    label: locales.value[localePath.value]?.label,
    // the language menu links to the route locale path of the language
    link: localePath.value,
  }))
  const localeLinks = computed(() =>
    Object.entries(locales.value).flatMap(([path, value]) =>
      path === localePath.value
        ? []
        : [
            {
              text: value.label,
              link: resolveLocaleLink(
                route,
                {
                  // the key of the locale is the path prefix of its pages and
                  // the target of the language menu
                  targetLocalePath: path,
                  currentLocalePath: localePath.value,
                  linkToCorrespondingPage,
                },
                routePaths.value,
              ),
              lang: value.lang,
              dir: value.dir,
            },
          ],
    ),
  )

  return { currentLang, localeLinks }
}

export interface ResolveLocaleLinkOptions {
  /**
   * The route locale path of the target locale, which is the target of its
   * language menu item
   *
   * 目标语言的路由路径，即该语言菜单项的跳转目标
   */
  targetLocalePath: string
  /**
   * The route path of the current locale, which is the path prefix of its pages
   *
   * 当前语言的路由路径，即该语言页面的路径前缀
   */
  currentLocalePath: string
  /** Whether to append the current page path / 是否追加当前页面路径 */
  linkToCorrespondingPage: boolean
}

/**
 * Resolve the link to a locale
 *
 * When the page has no counterpart in the target locale, the link falls back to
 * the home page of that locale instead of a missing route. The page path is
 * stripped of the route locale path of the current locale.
 *
 * 解析指向某个语言的链接
 *
 * 当目标语言中没有对应页面时，链接会回落到该语言的首页，而不是一个不存在的路由。 页面路径会去掉当前语言的路由路径。
 *
 * @param route - The current route / 当前路由
 * @param options - Options of the link / 链接选项
 * @param routePaths - The paths that exist in the site / 站点中存在的路径
 * @returns The resolved locale link / 解析后的语言链接
 */
export const resolveLocaleLink = (
  route: ReturnType<typeof useRoute>,
  options: ResolveLocaleLinkOptions,
  routePaths?: ReadonlySet<string>,
): string => {
  const { targetLocalePath, currentLocalePath, linkToCorrespondingPage } =
    options
  // the current page suffix (query and hash) of the route
  const suffix = route.fullPath.startsWith(route.path)
    ? route.fullPath.slice(route.path.length)
    : route.hash
  // the page path without the prefix of the current locale, derived from the
  // route instead of the page file so that it also works for the pages that
  // have no file, such as the generated dynamic pages
  const pagePath = route.path.startsWith(currentLocalePath)
    ? route.path.slice(currentLocalePath.length)
    : ''

  const pageLink = normalizeLink(
    targetLocalePath,
    linkToCorrespondingPage,
    pagePath,
    !CLEAN_URLS,
  )

  // the locale home page is always a valid target
  if (!linkToCorrespondingPage || !routePaths) return pageLink + suffix

  if (routePaths.has(tryDecodePath(pageLink))) return pageLink + suffix

  // the query and the hash belong to the missing page, so the home page of
  // the target locale is linked without them
  return targetLocalePath
}

const normalizeLink = (
  localePath: string,
  appendPagePath: boolean,
  pagePath: string,
  addHtmlExt: boolean,
): string => {
  return appendPagePath
    ? localePath.replace(/\/$/, '') +
        ensureLeadingSlash(
          pagePath
            // VuePress treats both `index.md` and `README.md` as the index of a
            // directory, so the locale link itself is enough for them.
            .replace(/(^|\/)(?:index|README)\.md$/u, '$1')
            .replace(/\.md$/, addHtmlExt ? '.html' : ''),
        )
    : localePath
}
