import type { RedirectBehaviorConfig } from '../../shared/index.js'

/**
 * Options to resolve the locale redirect of the dev server
 *
 * 解析开发服务器语言重定向的选项
 */
export interface LocaleRedirectOptions {
  /**
   * Behavior when a locale version is not available for current link
   *
   * 当前链接没有可用的语言版本时的行为
   */
  defaultBehavior: RedirectBehaviorConfig['defaultBehavior']

  /**
   * Default locale path
   *
   * 默认语言路径
   */
  defaultLocalePath: string | undefined

  /**
   * Preferred languages of the user
   *
   * 用户的首选语言
   */
  languages: readonly string[]

  /**
   * Locale path and its languages
   *
   * 语言路径及其语言
   */
  localeEntries: readonly (readonly [string, string[]])[]

  /**
   * Whether fallback to other locales defined by the user
   *
   * 是否回退到用户定义的其他语言
   */
  localeFallback: boolean

  /**
   * Full path of the current route, including the query and the hash
   *
   * 当前路由的完整路径，包含查询参数与哈希
   */
  routeFullPath: string

  /**
   * Path of the current route
   *
   * 当前路由的路径
   */
  routePath: string

  /**
   * Paths of all registered routes
   *
   * 所有已注册路由的路径
   */
  routePaths: readonly string[]
}

/**
 * Resolve the target of the dev server locale redirect
 *
 * 解析开发服务器语言重定向的目标
 *
 * @param options - Options to resolve the redirect / 解析重定向的选项
 * @returns The target path, or `null` when no redirect is needed /
 *   重定向目标路径，无需重定向时为 `null`
 */
export const resolveLocaleRedirect = ({
  defaultBehavior,
  defaultLocalePath,
  languages,
  localeEntries,
  localeFallback,
  routeFullPath,
  routePath,
  routePaths,
}: LocaleRedirectOptions): string | null => {
  const routeExists = (localePath: string): boolean =>
    routePaths.includes(routePath.replace('/', localePath))

  const defaultLocale =
    defaultLocalePath && routeExists(defaultLocalePath)
      ? defaultLocalePath
      : localeEntries.find(([localePath]) => routeExists(localePath))?.[0]

  let matchedLocalePath: string | null = null

  // get matched locale
  // oxlint-disable-next-line no-labels
  findLanguage: for (const lang of languages) {
    for (const [localePath, langs] of localeEntries) {
      if (langs.includes(lang)) {
        if (localeFallback && !routeExists(localePath)) continue

        matchedLocalePath = localePath
        // oxlint-disable-next-line no-labels
        break findLanguage
      }
    }
  }

  // default link
  const defaultRoute = defaultLocale
    ? routeFullPath.replace('/', defaultLocale)
    : null

  // a locale matches
  if (matchedLocalePath) {
    const localeRoute = routeFullPath.replace('/', matchedLocalePath)

    // the locale page exists
    if (routeExists(matchedLocalePath)) return localeRoute
    // the page does not exist
    if (defaultBehavior === 'homepage') return matchedLocalePath
    // default locale page
    if (defaultBehavior === 'defaultLocale' && defaultRoute) return defaultRoute
    // as is to get a 404 page of that locale
    return localeRoute
  }

  // we have a default page
  if (defaultRoute) return defaultRoute
  if (routePath !== '/404.html') return '/404.html'

  return null
}
