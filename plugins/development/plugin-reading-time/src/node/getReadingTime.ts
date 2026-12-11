import type { ReadingTime } from '../shared/index.js'

// Scripts that do not separate words with whitespace and need dictionary-based segmentation
const COMPLEX_SCRIPT_REGEX =
  /[\p{Script=Thai}\p{Script=Khmer}\p{Script=Lao}\p{Script=Myanmar}]+/gu

// Han and Kana characters are counted one by one
const HAN_KANA_REGEX =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u30FC]\p{Mark}*/gu

// Other scripts are counted by whitespace-separated words.
// \p{Mark} keeps decomposed diacritics attached to their base letter.
// . @ / : keep emails and URLs in one piece.
const WORD_REGEX = /[\p{Letter}\p{Mark}\p{Nd}_\s.@/:]+/gu

const HAN_REGEX = /\p{Script=Han}/gu
const KANA_REGEX = /[\p{Script=Hiragana}\p{Script=Katakana}\u30FC]/gu
const WORD_CHARACTER_REGEX = /[\p{Letter}\p{Nd}_]/u

let wordSegmenter: Intl.Segmenter | undefined

/**
 * Extract whitespace-separated words from content
 *
 * 从内容中提取以空白分隔的单词
 *
 * @param content - Content to extract words from
 * @returns Matched words or null
 */
const getWords = (content: string): RegExpMatchArray | null =>
  content.match(WORD_REGEX)

/**
 * Get the word count of scripts that do not use whitespace
 *
 * 获取不以空白分词的语言的字数
 *
 * @param content - Content to count words
 * @returns Word count
 */
const getComplexWordNumber = (content: string): number => {
  const matches = content.match(COMPLEX_SCRIPT_REGEX)

  if (!matches) return 0

  const text = matches.join(' ')

  // Fall back to whitespace segmentation when Intl.Segmenter is unavailable
  if (typeof Intl.Segmenter !== 'function')
    return text.trim().split(/\s+/u).length

  wordSegmenter ??= new Intl.Segmenter(undefined, { granularity: 'word' })

  let count = 0

  for (const { isWordLike } of wordSegmenter.segment(text))
    if (isWordLike) count += 1

  return count
}

/**
 * Get word number of given string
 *
 * 获取给定字符串的字数
 *
 * @example
 *   getWordNumber('Hello world') // 2
 *   getWordNumber('你好世界') // 4
 *   getWordNumber('日本語のテスト') // 7
 *   getWordNumber('안녕하세요 세계') // 2
 *
 * @param content - Content to count words / 用于统计字数的内容
 * @returns Word count / 字数
 */
export const getWordNumber = (content: string): number => {
  const wordContent = content
    .replaceAll(COMPLEX_SCRIPT_REGEX, ' ')
    .replaceAll(HAN_KANA_REGEX, ' ')

  return (
    (getWords(wordContent)?.reduce(
      (accumulator, word) =>
        accumulator +
        word
          .trim()
          .split(/\s+/u)
          .filter((part) => WORD_CHARACTER_REGEX.test(part)).length,
      0,
    ) ?? 0) +
    (content.match(HAN_REGEX)?.length ?? 0) +
    (content.match(KANA_REGEX)?.length ?? 0) +
    getComplexWordNumber(content)
  )
}

/**
 * Get reading time info
 *
 * 获取阅读时间信息
 *
 * @example
 *   getReadingTime('Hello world', 300)
 *   // { minutes: 0.01, words: 2 }
 *
 * @param content - Content to calculate reading time / 用于计算阅读时间的内容
 * @param wordsPerMinute - Reading speed in words per minute, defaults to `300`
 *   / 每分钟阅读的字数，默认为 `300`
 * @returns Reading time information / 阅读时间信息
 */
export const getReadingTime = (
  content: string,
  wordsPerMinute = 300,
): ReadingTime => {
  const words = getWordNumber(content || '')

  return {
    minutes: Math.round((words / wordsPerMinute) * 100) / 100,
    words,
  }
}
