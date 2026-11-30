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
