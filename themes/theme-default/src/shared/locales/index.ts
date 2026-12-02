/* the table is assembled from one module per language */
/* oxlint-disable import/max-dependencies */

import { deTexts } from './de.js'
import { enTexts } from './en.js'
import { esTexts } from './es.js'
import { fiTexts } from './fi.js'
import { frTexts } from './fr.js'
import { huTexts } from './hu.js'
import { idTexts } from './id.js'
import { itTexts } from './it.js'
import { jaTexts } from './ja.js'
import { koTexts } from './ko.js'
import { nlTexts } from './nl.js'
import { plTexts } from './pl.js'
import { ptTexts } from './pt.js'
import { ruTexts } from './ru.js'
import { skTexts } from './sk.js'
import { trTexts } from './tr.js'
import type { ThemeLocaleText } from './types.js'
import { ukTexts } from './uk.js'
import { viTexts } from './vi.js'
import { zhTexts } from './zh.js'

export type { ThemeLocaleText } from './types.js'

/**
 * Built-in texts of the theme in every supported language
 *
 * 主题在所有支持的语言下的内置文案
 *
 * The languages are listed in the canonical order of the supported locales.
 *
 * 语言按支持语言的规范顺序排列。
 */
export const THEME_LOCALES: [string[], ThemeLocaleText][] = [
  ...enTexts,
  ...zhTexts,
  ...deTexts,
  ...viTexts,
  ...ukTexts,
  ...ruTexts,
  ...ptTexts,
  ...plTexts,
  ...skTexts,
  ...frTexts,
  ...esTexts,
  ...itTexts,
  ...jaTexts,
  ...trTexts,
  ...koTexts,
  ...fiTexts,
  ...huTexts,
  ...idTexts,
  ...nlTexts,
]

const fallbackText: ThemeLocaleText = THEME_LOCALES[0][1]

/**
 * Resolve the built-in texts of the theme
 *
 * 解析主题的内置文案
 *
 * The language is matched case-insensitively: exactly first, then with its
 * script or region subtag, then by its language code, and the English text is
 * used when the language is unknown. A Chinese locale without a script subtag
 * is written in Traditional Chinese in Hong Kong and Macau.
 *
 * 按语言代码大小写不敏感地匹配：先精确匹配，再匹配带书写系统或地区子标签的代码，最后匹配语言代码；语言未知时回退到英文文案。
 * 未标明书写系统的中文在港澳使用繁体中文。
 *
 * @param lang - Language of the current site locale / 当前站点语言的语言代码
 * @returns Built-in texts of the theme / 主题的内置文案
 */
const localeTextMap = new Map<string, ThemeLocaleText>()

for (const [langs, text] of THEME_LOCALES)
  for (const code of langs) localeTextMap.set(code.toLowerCase(), text)

const matchLocaleText = (code: string): ThemeLocaleText | undefined =>
  localeTextMap.get(code.toLowerCase())

export const resolveThemeLocaleText = (lang: string): ThemeLocaleText => {
  const normalized = lang.toLowerCase()
  const [language, subTag] = normalized.split('-')
  const subTagMatch = subTag
    ? matchLocaleText(`${language}-${subTag}`)
    : undefined
  const isTraditionalChinese =
    language === 'zh' && (subTag === 'hk' || subTag === 'mo')

  return (
    matchLocaleText(normalized) ??
    subTagMatch ??
    (isTraditionalChinese ? matchLocaleText('zh-hant') : undefined) ??
    matchLocaleText(language) ??
    fallbackText
  )
}

/**
 * Resolve the built-in texts for the languages of the site locales
 *
 * 为站点语言的各个语言解析内置文案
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
export const resolveThemeLocaleTexts = (
  locales: Record<string, { lang?: string } | undefined>,
  defaultLang = 'en-US',
): Record<string, ThemeLocaleText> => {
  const texts: Record<string, ThemeLocaleText> = {}

  for (const locale of Object.values(locales)) {
    const lang = locale?.lang ?? defaultLang

    texts[lang] ??= resolveThemeLocaleText(lang)
  }

  return texts
}
