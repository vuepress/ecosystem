import type { App } from 'vuepress'

import type { ExactLocaleConfig, LocaleDataValue } from '../../shared/index.js'
import { deepAssign, fromEntries, isPlainObject } from '../../shared/index.js'
import { Logger } from '../utils/index.js'
import type { DefaultLocaleInfo, LocaleDataConfig } from './types.js'

/**
 * Get locale info
 *
 * 获取本地化信息
 *
 * @example
 *   getLocaleInfo(app)
 *
 * @param app - VuePress App / VuePress 应用
 * @param logger - Logger / 日志记录器
 * @returns Array of locale path and language pairs / 本地化路径和语言对的数组
 */
export const getLocaleInfo = (
  app: App,
  logger?: Logger,
): [localePath: string, lang: string][] => {
  const localeEntries = Object.entries(app.options.locales)

  if (localeEntries.length === 0) return [['/', app.options.lang]]

  return localeEntries.map(([path, { lang }]) => {
    if (lang) return [path, lang]

    if (app.options.debug) {
      ;(logger ?? console).warn(
        `Locale ${path} is missing lang config, fallback to root lang ${app.options.lang}`,
      )
    }

    return [path, app.options.lang]
  })
}

/**
 * Get the locale data of the given language
 *
 * 获取给定语言的本地化数据
 *
 * It matches language codes case-insensitively. It prefers the exact match,
 * then progressively strips trailing subtags (`zh-Hant-HK` → `zh-Hant` → `zh`),
 * then `en-US` / `en`, and finally falls back to the first entry.
 *
 * 它不区分大小写地匹配语言代码，优先匹配精确语言，其次从右向左逐级剥离子标签（`zh-Hant-HK` → `zh-Hant` → `zh`），然后是
 * `en-US` / `en`，最后回退到第一个条目。
 *
 * @example
 *   getLocaleData(localeInfo, 'en-US')
 *
 * @param info - Default locale info / 默认本地化信息
 * @param lang - Language code / 语言代码
 * @param logger - Logger / 日志记录器
 * @returns Locale data of the language / 该语言的本地化数据
 */
export const getLocaleData = <Locale extends LocaleDataValue>(
  info: DefaultLocaleInfo<Locale>,
  lang: string,
  logger?: Logger,
): Locale => {
  // Language tags are case-insensitive, so compare them in lowercase.
  const subtags = lang.toLowerCase().split('-')

  // Look up the exact tag first, then progressively drop trailing subtags so
  // that `zh-Hant-HK` falls back to `zh-Hant` before `zh`.
  while (subtags.length > 0) {
    const candidate = subtags.join('-')

    const localeData = info.find(([langs]) =>
      langs.some((item) => item.toLowerCase() === candidate),
    )

    if (localeData) return localeData[1]

    subtags.pop()
  }
  ;(logger ?? console).warn(`${lang} is missing its i18n config`)

  return (
    // en-US
    (
      info.find(([langs]) =>
        langs.some((item) => item.toLowerCase() === 'en-us'),
      ) ??
      // en
      info.find(([langs]) =>
        langs.some((item) => item.toLowerCase().startsWith('en')),
      ) ??
      // first one
      info[0]
    )[1]
  )
}

/**
 * Options for getting the final locale config
 *
 * 获取最终本地化配置的选项
 */
export interface GetLocaleConfigOption<
  Locale extends LocaleDataValue = LocaleDataValue,
> {
  /**
   * VuePress Node app
   *
   * VuePress Node 应用
   */
  app: App
  /**
   * Default locale info
   *
   * 默认本地化信息
   */
  default: DefaultLocaleInfo<Locale>
  /**
   * User locale config
   *
   * 用户本地化配置
   *
   * @default {}
   */
  config?: LocaleDataConfig<Locale> | undefined
  /**
   * Plugin name, used as the logger name
   *
   * 插件名称，用作日志记录器名称
   */
  name?: string
}

/**
 * Get final locale config for client
 *
 * 获取客户端的最终本地化配置
 *
 * The locale data can be a plain object or a string. Plain objects are deeply
 * merged with the user config, while strings are used as-is and the user config
 * overrides them when present.
 *
 * 本地化数据可以是普通对象或字符串。普通对象会与用户配置深度合并，而字符串会直接使用，存在用户配置时会覆盖它。
 *
 * @example
 *   const locales = getFullLocaleConfig({
 *     app,
 *     name: 'plugin-example',
 *     default: defaultLocaleInfo,
 *   })
 *
 * @param options - Configuration options / 配置选项
 * @returns Final locale config / 最终本地化配置
 */
export const getFullLocaleConfig = <
  Locale extends LocaleDataValue = LocaleDataValue,
>({
  app,
  name,
  default: defaultLocaleData,
  config: userLocalesConfig = {},
}: GetLocaleConfigOption<Locale>): ExactLocaleConfig<Locale> => {
  const logger = new Logger(name)
  const localeInfo = getLocaleInfo(app, logger)

  return fromEntries(
    localeInfo.map<[string, Locale]>(([localePath, lang]) => {
      const defaultData = getLocaleData(defaultLocaleData, lang, logger)
      const userData = userLocalesConfig[localePath] as
        | Partial<Locale>
        | undefined

      // Deep merging only applies to plain objects. String and other non-plain
      // locale data is used as-is, otherwise `deepAssign` would iterate it and
      // turn a string into an object of its characters.
      if (
        isPlainObject(defaultData) &&
        (userData == null || isPlainObject(userData))
      )
        return [localePath, deepAssign({}, defaultData, userData ?? {})]

      return [localePath, (userData ?? defaultData) as Locale]
    }),
  ) as ExactLocaleConfig<Locale>
}
