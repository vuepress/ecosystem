// oxlint-disable-next-line no-control-regex
const nonASCIIRegExp = /[^\u0000-\u007F]/u

const splitWords = (content: string): string[] =>
  content
    .split(/\s+/gu)
    .map((str) => str.trim())
    .filter(Boolean)

// `-` is not escaped: it is only special inside a character class, and `\-`
// is an invalid escape outside of one in unicode mode.
const escapeRegExp = (str: string): string =>
  str.replaceAll(/[/\\^$*+?.()|[\]{}]/gu, String.raw`\$&`)

/**
 * Whether a query is matched by the given strings
 *
 * A query containing non-ASCII characters is matched by words, while an ASCII
 * query is matched by whole words, except the last one which may be a prefix.
 *
 * 给定的字符串是否匹配某个查询
 *
 * 包含非 ASCII 字符的查询按单词匹配，纯 ASCII 查询按完整单词匹配，但最后一个单词可以是前缀。
 *
 * @example
 *   import { isQueryMatched } from '@vuepress/plugin-search/client'
 *
 *   isQueryMatched('vue', ['VuePress']) // true
 *
 * @param query - Search query / 搜索词
 * @param toMatch - Strings to match against / 用于匹配的字符串
 * @returns Whether the query is matched / 查询是否匹配
 */
export const isQueryMatched = (query: string, toMatch: string[]): boolean => {
  const toMatchStr = toMatch.join(' ')
  const words = splitWords(query)

  if (nonASCIIRegExp.test(query)) {
    // if the query has non-ASCII chars, treat as other languages
    // every word must be found, consistent with the ASCII branch below
    return words.every((word) => toMatchStr.toLowerCase().includes(word))
  }

  // if the query only has ASCII chars, treat as English
  const hasTrailingSpace = query.endsWith(' ')
  const searchRegex = new RegExp(
    `${words
      .map((word, index) => {
        if (words.length === index + 1 && !hasTrailingSpace) {
          // The last word - ok with the word being "startsWith"-like
          return `(?=.*\\b${escapeRegExp(word)})`
        }
        // Not the last word - expect the whole word exactly
        return `(?=.*\\b${escapeRegExp(word)}\\b)`
      })
      .join('')}.+`,
    'giu',
  )
  return searchRegex.test(toMatchStr)
}
