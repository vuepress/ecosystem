import { components } from '@orama/orama'
import type { DefaultTokenizer, Tokenizer } from '@orama/orama'
import {
  FALLBACK_LANGUAGE,
  createSegmenter,
  foldToken,
  segmentWords,
} from '@vuepress/search-helper/shared'

import { TOKENIZER_LANGUAGES, getOramaLanguage } from './language.js'

/**
 * Tokenizer of an index.
 *
 * The stop-words are carried by the tokenizer, so that they can be embedded
 * into the index and restored along with it. Orama itself only serializes the
 * language of the tokenizer, so the tokenizer has to expose them.
 *
 * 索引的分词器。
 *
 * 停用词由分词器携带，以便内嵌到索引中并随其一起还原。Orama 本身只会序列化分词器的语言，因此分词器必须暴露它们。
 */
export interface SearchTokenizer extends Tokenizer {
  /** Stop-words of the language 语言的停用词 */
  stopWords?: string[]
}

/**
 * Orama language used by the normalizer.
 *
 * Only the diacritics folding of the normalizer is used, which is the same for
 * every language, so the default one is used.
 *
 * 规范化器使用的 Orama 语言。
 *
 * 只使用规范化器的变音符号折叠，它对所有语言都相同，因此使用默认语言。
 */
const NORMALIZER_LANGUAGE = 'english'

/**
 * Regex matching a character that can be part of a word.
 *
 * 匹配可组成单词的字符的正则。
 */
const WORD_CHAR_REGEXP = /[\p{L}\p{N}]/u

/**
 * Create the normalizer used to normalize the tokens of the generic tokenizer.
 *
 * Orama's built-in tokenizer is reused so that tokens are normalized exactly
 * like the ones of the supported languages: stop-words are removed and
 * diacritics are folded. Its language only affects the (unused) splitter and
 * the cache keys, so the fallback one is used.
 *
 * 创建用于规范化通用分词器词条的规范化器。
 *
 * 复用 Orama
 * 内置的分词器，使词条与受支持语言的词条完全一致地被规范化：移除停用词并折叠变音符号。其语言只影响（未使用的）分隔符与缓存键，因此使用回退语言。
 *
 * @param stopWords - Stop-words of the language / 语言的停用词
 * @returns Orama tokenizer / Orama 分词器
 */
const createNormalizer = (stopWords?: string[]): DefaultTokenizer =>
  components.tokenizer.createTokenizer({
    language: NORMALIZER_LANGUAGE,
    stopWords,
    // The tokens are already deduplicated
    allowDuplicates: true,
  })

/**
 * Fold the diacritics that Orama itself does not fold.
 *
 * Orama only replaces the characters of the Latin-1 Supplement and Latin
 * Extended-A blocks, so Vietnamese, Romanian and other Latin diacritics survive
 * it. Only characters that fold into an ASCII letter are folded, so combining
 * marks of other scripts, such as the Japanese voiced sound marks, are
 * preserved. Folding is applied to the index and to the queries alike, so it
 * never breaks a match.
 *
 * 折叠 Orama 自身不会折叠的变音符号。
 *
 * Orama 只替换拉丁字母补充与拉丁字母扩展 A 区段的字符，因此越南语、罗马尼亚语及其他拉丁语的变音符号会被保留。只有折叠后为 ASCII
 * 字母的字符才会被折叠，因此其他文字的变音符号（例如日语的浊点）会被保留。折叠会同时应用于索引与查询，因此不会破坏匹配。
 *
 * @param tokens - Tokens / 词条
 * @returns Folded tokens / 折叠后的词条
 */
const foldTokens = (tokens: string[]): string[] =>
  tokens.map((token) => foldToken(token))

/**
 * Create a tokenizer that segments text with `Intl.Segmenter`.
 *
 * It is used for Chinese and Japanese, and for the languages that Orama does
 * not support.
 *
 * 创建使用 `Intl.Segmenter` 分词的分词器。
 *
 * 它用于中文与日文，以及 Orama 不支持的语言。
 *
 * @param language - Language tag / 语言标签
 * @param stopWords - Stop-words of the language / 语言的停用词
 * @returns Orama tokenizer / Orama 分词器
 */
const createSegmenterTokenizer = (
  language: string,
  stopWords?: string[],
): SearchTokenizer => {
  const segmenter = createSegmenter(language)
  const normalizer = createNormalizer(stopWords)

  return {
    language: language || FALLBACK_LANGUAGE,
    normalizationCache: normalizer.normalizationCache,
    stopWords,
    tokenize: (raw: string): string[] => {
      // Match the behavior of the default Orama tokenizer for non-strings
      if (typeof raw !== 'string') return [raw]

      const normalized = raw.normalize('NFC')

      return [
        ...new Set(
          foldTokens(
            segmentWords(normalized, segmenter)
              .map((token) => token.toLowerCase().trim())
              .filter((token) => token && WORD_CHAR_REGEXP.test(token))
              // Stop-words and diacritics are handled by Orama itself
              .map((token) => normalizer.normalizeToken('', token, true))
              .filter(Boolean),
          ),
        ),
      ]
    },
  }
}

/**
 * Create an out-of-the-box tokenizer for the given language.
 *
 * The tokenizer is chosen from the locale language:
 *
 * - Chinese and Japanese are segmented into words with `Intl.Segmenter` instead
 *   of splitting on whitespace.
 * - The languages supported by Orama use its built-in tokenizer.
 * - Any other language falls back to `Intl.Segmenter`.
 *
 * Tokens are lowercased, stop-words are removed and diacritics are folded, so
 * that `Café` matches `cafe` and `VuePress` matches `vuepress`.
 *
 * Since a word is only matched when the index and the query are tokenized the
 * same way, the tokenizer only depends on the language and the stop-words: an
 * index is always tokenized again with the tokenizer of its language when it is
 * restored, see `createIndex` and `decodeIndex`.
 *
 * 为给定语言创建开箱即用的分词器。
 *
 * 分词器根据语言环境的语言选择：
 *
 * - 中文与日文使用 `Intl.Segmenter` 分词，而不是按空格拆分。
 * - Orama 支持的语言使用其内置分词器。
 * - 其他语言回退到 `Intl.Segmenter`。
 *
 * 词条会被转换为小写、移除停用词并折叠变音符号，因此 `Café` 能匹配 `cafe`，`VuePress` 能匹配 `vuepress`。
 *
 * 由于只有索引与查询用相同方式分词时才能匹配，分词器只取决于语言与停用词：索引还原时始终会使用其语言对应的分词器重新分词，见 `createIndex` 与
 * `decodeIndex`。
 *
 * @example
 *   import { createTokenizer } from '@vuepress/plugin-orama'
 *
 *   createTokenizer('zh-CN').tokenize('中文内容') // ['中文', '内容']
 *
 * @param language - Language of the locale (e.g. `zh-CN`) / 语言环境的语言（如 `zh-CN`）
 * @param stopWords - Stop-words of the language, provided by `@orama/stopwords`
 *   / 语言的停用词，由 `@orama/stopwords` 提供
 * @returns Orama tokenizer / Orama 分词器
 */
export const createTokenizer = (
  language: string,
  stopWords?: string[],
): SearchTokenizer => {
  const oramaLanguage = getOramaLanguage(language)

  // Languages handled by the built-in tokenizer already lowercase their tokens,
  // remove the stop-words and fold the diacritics
  if (oramaLanguage && !TOKENIZER_LANGUAGES.includes(oramaLanguage)) {
    const tokenizer = components.tokenizer.createTokenizer({
      language: oramaLanguage,
      stopWords,
    })

    // The language tag is kept, so that the tokenizer can be recreated from it
    return {
      language: language || oramaLanguage,
      normalizationCache: tokenizer.normalizationCache,
      stopWords: tokenizer.stopWords,
      tokenize: (raw: string) =>
        typeof raw === 'string'
          ? foldTokens(tokenizer.tokenize(raw.normalize('NFC')))
          : [raw],
    }
  }

  return createSegmenterTokenizer(language, stopWords)
}
