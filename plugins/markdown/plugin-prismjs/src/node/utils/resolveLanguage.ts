import type { HighlightLanguage } from './languages.js'
// oxlint-disable-next-line import/no-namespace
import * as languages from './languages.js'

type LanguageAlias = string

type LanguagesMap = Record<LanguageAlias, HighlightLanguage>

/**
 * A key-value map to get language info from alias
 *
 * - Key: alias
 * - Value: language
 */
let languagesMap: LanguagesMap | null = null

/**
 * Lazy generate languages map
 *
 * @returns Languages map
 */
const getLanguagesMap = (): LanguagesMap =>
  (languagesMap ??= Object.fromEntries(
    Object.values(languages).flatMap((item) =>
      item.aliases.map((alias) => [alias, item]),
    ),
  ))

/**
 * Resolve language for highlight from token info
 *
 * 从代码标记信息中解析高亮语言
 *
 * @example
 *   import { resolveLanguage } from '@vuepress/plugin-prismjs'
 *
 *   const lang = resolveLanguage('js {1,3-5}')
 *   console.log(lang.name) // 'javascript'
 *
 * @param info - Token info string / 代码标记信息字符串
 * @returns Language information / 语言信息
 */
export const resolveLanguage = (info: string): HighlightLanguage => {
  // get user-defined language alias
  const alias = /^(?<lang>[^ :[{]+)/u.exec(info)?.groups?.lang || 'text'

  // if the alias does not have a match in the map
  // fallback to the alias itself
  const languagesLookup = getLanguagesMap()

  // only own keys are valid aliases
  return Object.hasOwn(languagesLookup, alias)
    ? languagesLookup[alias]
    : {
        name: alias,
        ext: alias,
        aliases: [alias],
      }
}
