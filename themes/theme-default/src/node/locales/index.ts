/* the table is assembled from one module per language */
/* oxlint-disable import/max-dependencies */

import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'
import { deI18n } from './de.js'
import { enI18n } from './en.js'
import { esI18n } from './es.js'
import { fiI18n } from './fi.js'
import { frI18n } from './fr.js'
import { huI18n } from './hu.js'
import { idI18n } from './id.js'
import { itI18n } from './it.js'
import { jaI18n } from './ja.js'
import { koI18n } from './ko.js'
import { nlI18n } from './nl.js'
import { plI18n } from './pl.js'
import { ptI18n } from './pt.js'
import { ruI18n } from './ru.js'
import { skI18n } from './sk.js'
import { trI18n } from './tr.js'
import { ukI18n } from './uk.js'
import { viI18n } from './vi.js'
import { zhI18n } from './zh.js'

/**
 * Built-in texts of the theme in every supported language
 *
 * 主题在所有支持的语言下的内置文案
 *
 * The languages are listed in the canonical order of the supported locales.
 *
 * 语言按支持语言的规范顺序排列。
 */
export const themeI18nInfo: DefaultLocaleInfo<ThemeI18n> = [
  ...enI18n,
  ...zhI18n,
  ...deI18n,
  ...viI18n,
  ...ukI18n,
  ...ruI18n,
  ...ptI18n,
  ...plI18n,
  ...skI18n,
  ...frI18n,
  ...esI18n,
  ...itI18n,
  ...jaI18n,
  ...trI18n,
  ...koI18n,
  ...fiI18n,
  ...huI18n,
  ...idI18n,
  ...nlI18n,
]

const fallbackI18n: ThemeI18n = themeI18nInfo[0][1]

const i18nMap = new Map<string, ThemeI18n>()

for (const [langs, i18n] of themeI18nInfo)
  for (const lang of langs) i18nMap.set(lang.toLowerCase(), i18n)

const matchI18n = (lang: string): ThemeI18n | undefined =>
  i18nMap.get(lang.toLowerCase())

/**
 * Resolve the built-in texts of the theme in a language
 *
 * 解析主题在某个语言下的内置文案
 *
 * The language is matched case-insensitively: exactly first, then with its
 * script or region subtag, then by its language code, and the English text is
 * used when the language is unknown. A Chinese locale without a script subtag
 * is written in Traditional Chinese in Hong Kong and Macau.
 *
 * 按语言代码大小写不敏感地匹配：先精确匹配，再匹配带书写系统或地区子标签的代码，最后匹配语言代码；语言未知时回退到英文文案。
 * 未标明书写系统的中文在港澳使用繁体中文。
 *
 * @param lang - Language code / 语言代码
 * @returns Built-in texts of the theme / 主题的内置文案
 */
export const resolveThemeI18n = (lang: string): ThemeI18n => {
  const normalized = lang.toLowerCase()
  const [language, subTag] = normalized.split('-')
  const subTagMatch = subTag ? matchI18n(`${language}-${subTag}`) : undefined
  const isTraditionalChinese =
    language === 'zh' && (subTag === 'hk' || subTag === 'mo')

  return (
    matchI18n(normalized) ??
    subTagMatch ??
    (isTraditionalChinese ? matchI18n('zh-hant') : undefined) ??
    matchI18n(language) ??
    fallbackI18n
  )
}

/**
 * Resolve the built-in texts for the languages of the site locales
 *
 * 为站点各语言解析内置文案
 *
 * Only the languages used by the site are resolved, and they are injected into
 * the client at build time, so a site never ships the texts of the languages it
 * does not use.
 *
 * 只解析站点使用到的语言，并在构建期注入客户端，因此站点不会携带未使用语言的文案。
 *
 * A locale which does not declare a language uses the language of the site.
 *
 * 未声明语言的 locale 使用站点的语言。
 *
 * @param locales - Locales of the site / 站点的语言配置
 * @param defaultLang - Language of the site / 站点的语言
 * @returns Built-in texts keyed by language code / 以语言代码为键的内置文案
 */
export const resolveThemeI18ns = (
  locales: Record<string, { lang?: string } | undefined>,
  defaultLang = 'en-US',
): Record<string, ThemeI18n> => {
  const i18ns: Record<string, ThemeI18n> = {}

  for (const locale of Object.values(locales)) {
    const lang = locale?.lang ?? defaultLang

    i18ns[lang] ??= resolveThemeI18n(lang)
  }

  return i18ns
}
