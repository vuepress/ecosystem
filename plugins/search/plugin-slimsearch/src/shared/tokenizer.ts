import {
  FALLBACK_LANGUAGE,
  createWordTokenizer,
} from '@vuepress/search-helper/shared'

/**
 * Tokenizer used to build and restore a SlimSearch index.
 *
 * The index and the queries have to be tokenized the same way, otherwise a word
 * is indexed under a form that the query side never produces.
 *
 * 用于构建和还原 SlimSearch 索引的分词器。
 *
 * 索引与查询必须以相同的方式分词，否则单词会以查询侧永远不会生成的形式被索引。
 *
 * @param text - Text to tokenize / 要分词的文本
 * @param fieldName - Name of the field being tokenized / 正在分词的字段名
 * @returns Tokens of the text / 文本的词条
 */
export type IndexTokenizer = (text: string, fieldName?: string) => string[]

/**
 * Create the tokenizer of a SlimSearch index.
 *
 * The `id` field is used as-is, because it is an internal identifier of the
 * engine rather than a natural language field. Every other field is tokenized
 * by `createWordTokenizer`, which lowercases the words and folds the diacritics
 * that have an ASCII form (e.g. `Café` becomes `cafe`), so the same tokenizer
 * must be used when the worker restores the index.
 *
 * 创建 SlimSearch 索引的分词器。
 *
 * `id` 字段按原样使用，因为它是引擎内部的标识符而不是自然语言字段。其它字段都由 `createWordTokenizer`
 * 分词，它会将单词转换为小写并折叠有 ASCII 形式的变音符号（如 `Café` 变为 `cafe`），因此工作线程还原索引时必须使用同一个分词器。
 *
 * @example
 *   import { createIndexTokenizer } from '@vuepress/plugin-slimsearch'
 *
 *   const tokenize = createIndexTokenizer('fr-FR')
 *   tokenize('Café') // ['cafe']
 *
 * @param language - Language of the locale, `en` when it is empty /
 *   语言环境的语言，为空时为 `en`
 * @returns Tokenizer of the index / 索引的分词器
 */
export const createIndexTokenizer = (
  language: string = FALLBACK_LANGUAGE,
): IndexTokenizer => {
  const tokenize = createWordTokenizer(language || FALLBACK_LANGUAGE)

  return (text, fieldName) => (fieldName === 'id' ? [text] : tokenize(text))
}

/**
 * Get the language from the path of a locale.
 *
 * The first segment of the path is the language subtag of the locale (e.g. `fr`
 * for `/fr/`), which is a safe fallback for a locale that the worker does not
 * know.
 *
 * 从语言环境的路径中获取语言。
 *
 * 路径的第一段就是语言环境的语言子标签（如 `/fr/` 的 `fr`），对于工作线程未知的语言环境，这是一个安全的回退值。
 *
 * @example
 *   import { getLocaleLanguageFromPath } from '@vuepress/plugin-slimsearch'
 *
 *   getLocaleLanguageFromPath('/fr/') // 'fr'
 *   getLocaleLanguageFromPath('/') // 'en'
 *
 * @param localePath - Path of the locale / 语言环境的路径
 * @returns Language of the locale, `en` for the root locale / 语言环境的语言，根语言环境为
 *   `en`
 */
export const getLocaleLanguageFromPath = (localePath: string): string =>
  localePath.split('/').find((segment) => segment !== '') ?? FALLBACK_LANGUAGE

/**
 * Resolve the language of a locale path from the languages embedded in the
 * worker.
 *
 * The worker does not have access to the VuePress app, so it receives the
 * language of every locale at build time. A locale missing from the map falls
 * back to its path subtag, then to `en`, so an unknown locale never throws.
 *
 * 从工作线程中内嵌的语言映射解析语言环境的语言。
 *
 * 工作线程无法访问 VuePress 应用，因此在构建期接收每个语言环境的语言。映射中缺失的语言环境会回退到其路径子标签，再回退到
 * `en`，因此未知语言环境永远不会抛错。
 *
 * @example
 *   import { resolveLocaleLanguage } from '@vuepress/plugin-slimsearch'
 *
 *   resolveLocaleLanguage({ '/fr/': 'fr-FR' }, '/fr/') // 'fr-FR'
 *
 * @param languages - Language of each locale path / 各语言环境路径的语言
 * @param localePath - Path of the locale / 语言环境的路径
 * @returns Language of the locale / 语言环境的语言
 */
export const resolveLocaleLanguage = (
  languages: Record<string, string> | undefined,
  localePath: string,
): string => languages?.[localePath] || getLocaleLanguageFromPath(localePath)
