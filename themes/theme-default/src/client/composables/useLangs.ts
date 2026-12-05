import { ensureLeadingSlash } from '@vuepress/helper/client'
import { computed } from 'vue'
import { useRoute, useRoutes } from 'vuepress/client'

import { decodePath } from '../utils/index.js'
import { CLEAN_URLS } from './useRuntimeBase.js'
import {
  useThemeLocalePath,
  useThemeLocales,
  type ThemeLocale,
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
    () => new Set(Object.keys(routes.value).map((path) => decodePath(path))),
  )
  const currentLang = computed(() => ({
    label: locales.value[localePath.value]?.label,
    link: locales.value[localePath.value]?.link ?? localePath.value,
  }))
  const localeLinks = computed(() =>
    Object.entries(locales.value).flatMap(([, value]) =>
      currentLang.value.label === value.label
        ? []
        : [
            {
              text: value.label,
              link: resolveLocaleLink(
                route,
                {
                  targetLocaleLink: value.link,
                  // the route locale path is the path prefix of the pages of
                  // the current locale, while `link` is only the target of the
                  // language menu and may point to another URL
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
  /** The link of the target locale / 目标语言的链接 */
  targetLocaleLink: ThemeLocale['link']
  /**
   * The route path of the current locale, which is the path prefix of its pages
   *
   * 当前语言的路由路径，即该语言页面的路径前缀
   */
  currentLocalePath: ThemeLocale['link']
  /** Whether to append the current page path / 是否追加当前页面路径 */
  linkToCorrespondingPage: boolean
}

/**
 * Resolve the link to a locale
 *
 * When the page has no counterpart in the target locale, the link falls back to
 * the home page of that locale instead of a missing route. The page path is
 * stripped of the route locale path of the current locale, not of its menu
 * link.
 *
 * 解析指向某个语言的链接
 *
 * 当目标语言中没有对应页面时，链接会回落到该语言的首页，而不是一个不存在的路由。 页面路径会去掉当前语言的路由路径，而不是该语言的菜单链接。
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
  const { targetLocaleLink, currentLocalePath, linkToCorrespondingPage } =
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
    targetLocaleLink,
    linkToCorrespondingPage,
    pagePath,
    !CLEAN_URLS,
  )

  // the locale home page is always a valid target
  if (!linkToCorrespondingPage || !routePaths) return pageLink + suffix

  if (routePaths.has(decodePath(pageLink))) return pageLink + suffix

  // the query and the hash belong to the missing page, so the home page of
  // the target locale is linked without them
  return targetLocaleLink
}

const normalizeLink = (
  localeLink: string,
  appendPagePath: boolean,
  pagePath: string,
  addHtmlExt: boolean,
): string => {
  return appendPagePath
    ? localeLink.replace(/\/$/, '') +
        ensureLeadingSlash(
          pagePath
            // VuePress treats both `index.md` and `README.md` as the index of a
            // directory, so the locale link itself is enough for them.
            .replace(/(^|\/)(?:index|README)\.md$/u, '$1')
            .replace(/\.md$/, addHtmlExt ? '.html' : ''),
        )
    : localeLink
}
