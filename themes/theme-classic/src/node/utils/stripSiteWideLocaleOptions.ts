import type { ClassicThemeLocaleOptions } from '../../shared/index.js'

/**
 * The options that are read from the root theme config only
 *
 * 只从根主题配置中读取的配置项
 */
const SITE_WIDE_OPTIONS = ['sidebarSorter', 'themePlugins'] as const

/**
 * The site-wide options that have already been warned about
 *
 * 已经警告过的站点级配置项
 */
const warnedOptions = new Set<string>()

/**
 * Warn about a site-wide option set in a locale config
 *
 * 对语言配置中出现的站点级配置项给出警告
 *
 * @param option - The option path, such as `locales['/zh/'].sidebarSorter` /
 *   配置项路径，例如 `locales['/zh/'].sidebarSorter`
 */
const warnSiteWideOption = (option: string): void => {
  if (warnedOptions.has(option)) return

  warnedOptions.add(option)
  // oxlint-disable-next-line no-console -- the warning is the purpose of this module
  console.warn(
    `[theme-classic] The \`${option}\` option is a site-wide option, it is ignored in a locale config. Set it in the root theme config instead.`,
  )
}

/**
 * Remove the site-wide options from the locale configs
 *
 * The site-wide options are read from the root theme config only, a value in a
 * locale config has no effect.
 *
 * 移除语言配置中的站点级配置项
 *
 * 站点级配置只从根主题配置中读取，语言配置中的值不会生效。
 *
 * @example
 *   import type { ClassicThemeLocaleOptions } from '@vuepress/theme-classic'
 *   import { stripSiteWideLocaleOptions } from '@vuepress/theme-classic'
 *
 *   // `sidebarSorter` is a site-wide option: it is removed from the locale
 *   // config and a warning is logged.
 *   const themeData = stripSiteWideLocaleOptions({
 *     locales: { '/zh/': { sidebarSorter: 'date' } },
 *   } as ClassicThemeLocaleOptions)
 *
 * @param themeData - The theme data with the root and the locale options /
 *   包含根配置与语言配置的主题数据
 * @returns The theme data without the site-wide locale options /
 *   不含站点级语言配置项的主题数据
 */
export const stripSiteWideLocaleOptions = (
  themeData: ClassicThemeLocaleOptions,
): ClassicThemeLocaleOptions => {
  const { locales } = themeData

  if (!locales) return themeData

  return {
    ...themeData,
    locales: Object.fromEntries(
      Object.entries(locales).map(([localePath, localeOptions]) => {
        for (const name of SITE_WIDE_OPTIONS) {
          if (!(name in localeOptions)) continue

          warnSiteWideOption(`locales['${localePath}'].${name}`)
        }

        const options = Object.fromEntries(
          Object.entries(localeOptions).filter(
            ([key]) => !(SITE_WIDE_OPTIONS as readonly string[]).includes(key),
          ),
        )

        return [localePath, options]
      }),
    ),
  }
}
