import { search } from '@orama/orama'
import { foldDiacritics } from '@vuepress/search-helper/shared'
import type { IndexItemDocument } from '@vuepress/search-helper/shared'

import type {
  SearchableProperty,
  SearchIndex,
  WorkerSearchOptions,
} from '../../shared/index.js'

/** Max count of the suggestions. 建议的最大数量。 */
const SUGGESTION_COUNT = 10

/**
 * Find the original-cased occurrence of a (lowercased and folded) token in a
 * field.
 *
 * The tokenizer lowercases tokens and folds their diacritics for indexing, so
 * we look the token up in the folded field text to preserve the document's case
 * in the suggestions.
 *
 * 在字段中查找小写且已折叠变音符号的词条所对应的原始大小写文本。
 *
 * 分词器为索引而将词条小写化并折叠变音符号，因此我们在折叠后的字段文本中进行查找，以便在建议中保留文档原有的大小写。
 *
 * @param field - Original field text 原始字段文本
 * @param token - Lowercased and folded token 小写且已折叠变音符号的词条
 * @returns Original-cased token, or null if not found 原始大小写的词条，未找到时返回 null
 */
const getOriginalToken = (field: string, token: string): string | null => {
  const fieldFolded = foldDiacritics(field.toLowerCase())
  const tokenFolded = foldDiacritics(token.toLowerCase())
  let index = 0

  while ((index = fieldFolded.indexOf(tokenFolded, index)) !== -1) {
    const original = field.slice(index, index + tokenFolded.length)

    if (foldDiacritics(original.toLowerCase()) === tokenFolded) return original
    index += tokenFolded.length
  }

  return null
}

/**
 * Get the unmodified text of the query before its last token.
 *
 * The last token is matched ignoring case and diacritics, using its last
 * occurrence so that the prefix is kept even when the token also appears in an
 * earlier word. The original text and spacing of the query are preserved.
 *
 * 获取查询中最后一个词条之前的原始文本。
 *
 * 匹配最后一个词条时忽略大小写与变音符号，并使用其最后一次出现的位置，因此即使该词条也出现在前面的单词中也能保留前缀。查询的原始文本与空格会被保留。
 *
 * @param query - Search query 搜索词
 * @param token - Last token of the query 查询的最后一个词条
 * @returns Text of the query before its last token 查询中最后一个词条之前的文本
 */
const getQueryPrefix = (query: string, token: string): string => {
  const foldedQuery = foldDiacritics(query.toLowerCase())
  const foldedToken = foldDiacritics(token.toLowerCase())
  const tokenIndex = foldedQuery.lastIndexOf(foldedToken)

  if (tokenIndex !== -1) return query.slice(0, tokenIndex)

  // The tokenizer can transform a token beyond case and diacritics. Fall back
  // to the text before the last whitespace-separated word in that case.
  // 分词器可能对词条做大小写与变音符号之外的变换，此时回退到最后一个以空白分隔的单词之前的文本。
  const match = /\s+(?<word>\S*)$/u.exec(query.trimEnd())

  return match
    ? query.slice(
        0,
        match.index + match[0].length - (match.groups?.word?.length ?? 0),
      )
    : ''
}

/**
 * Get auto suggestions for the query.
 *
 * Orama does not provide a built-in autosuggest API, so we collect tokens from
 * the fields of matched documents that extend the last token of the query with
 * a prefix. The suggestions keep the text of the query before its last token,
 * so accepting one completes the whole query instead of replacing it.
 *
 * The user limit, offset and sort options of the search do not apply to the
 * suggestions, and only the searched properties contribute tokens.
 *
 * 获取查询的自动建议。
 *
 * Orama 不提供内置的自动建议
 * API，因此我们从命中文档的字段中收集以查询最后一个词条为前缀扩展的词条。建议会保留查询中最后一个词条之前的文本，因此采纳一条建议会补全整个查询而不是替换它。
 *
 * 用户的 limit、offset 与排序选项不会作用于建议，且只有被搜索的属性会提供词条。
 *
 * @param query - Search query 搜索词
 * @param localeIndex - Locale search index 语言搜索索引
 * @param searchOptions - Search options 搜索选项
 * @returns Search suggestions 搜索建议
 */
export const getSuggestions = (
  query: string,
  localeIndex: SearchIndex,
  searchOptions: WorkerSearchOptions = {},
): string[] => {
  // Suggestions are collected from the matched documents, so the user
  // pagination and sorting must not truncate or reorder them
  const {
    properties,
    limit: _limit,
    offset: _offset,
    sortBy: _sortBy,
    ...rest
  } = searchOptions

  const searchedProperties: SearchableProperty[] =
    properties && properties !== '*'
      ? [...properties]
      : ['heading', 'text', 'customFields']

  const results = search(localeIndex, {
    term: query,
    threshold: 0,
    limit: SUGGESTION_COUNT,
    ...rest,
    properties: searchedProperties,
  })

  // Use the last token of the query for prefix matching, so that a multi-word
  // query suggests completions for its final word
  const queryToken =
    localeIndex.tokenizer.tokenize(query).pop()?.toLowerCase() ?? query
  const prefix = getQueryPrefix(query, queryToken)

  const completions = new Map<string, string>()

  ;(results as { hits: { document: IndexItemDocument }[] }).hits.forEach(
    ({ document }) => {
      const fields = [
        ...(searchedProperties.includes('heading') ? [document.heading] : []),
        ...(searchedProperties.includes('text') ? (document.text ?? []) : []),
        ...(searchedProperties.includes('customFields')
          ? (document.customFields ?? [])
          : []),
      ]

      fields.forEach((field) => {
        if (!field) return

        localeIndex.tokenizer.tokenize(field).forEach((token) => {
          if (
            token.startsWith(queryToken) &&
            token.length > queryToken.length &&
            !completions.has(token)
          )
            completions.set(token, getOriginalToken(field, token) ?? token)
        })
      })
    },
  )

  return [...completions.values()]
    .map((completion) => `${prefix}${completion}`)
    .slice(0, SUGGESTION_COUNT)
}
