import type { Tokenizer } from '@orama/orama'
import {
  FALLBACK_LANGUAGE,
  createSegmenter,
  foldDiacritics,
  segmentWords,
} from '@vuepress/search-helper/shared'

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
 * Regex matching a character that can be part of a word.
 *
 * 匹配可组成单词的字符的正则。
 */
const WORD_CHAR_REGEXP = /[\p{L}\p{N}]/u

/**
 * Normalize a word token for indexing.
 *
 * Words are segmented before normalization, then folded with the same
 * `foldDiacritics` used to match and highlight content. This keeps `İptal` and
 * `iptal` identical, preserves `ß` and Japanese sound marks, and folds accents
 * in other scripts as well as Latin. With the shared `foldToken` those
 * non-ASCII accents were kept instead, so unaccented Greek, Russian and Arabic
 * queries could no longer find accented content.
 *
 * 规范化用于索引的单词词条。
 *
 * 词条先分词再规范化，随后使用与匹配高亮内容相同的 `foldDiacritics` 折叠。这样既能让 `İptal` 与 `iptal` 保持一致，保留
 * `ß` 与日语浊音标记，也能折叠拉丁语系之外文字的变音符号。若使用共用的 `foldToken`，这些非 ASCII
 * 变音符号会被保留，导致不带重音的希腊语、俄语和阿拉伯语查询无法再找到带重音的内容。
 *
 * @param word - Word token 单词词条
 * @returns Normalized token 规范化后的词条
 */
const normalizeWord = (word: string): string =>
  foldDiacritics(word).toLowerCase()

/**
 * Create a tokenizer that segments text with `Intl.Segmenter`.
 *
 * It is used for every language, so that the indexed tokens, the query tokens
 * and the content matched for highlighting are normalized the same way.
 *
 * Orama's built-in language tokenizers are deliberately not used: their
 * language-specific splitters drop or truncate characters outside their
 * character set (non-ASCII Latin words, CJK characters in other locales,
 * Turkish `İ`) and their diacritic normalization rewrites `ß` to `s`, which
 * disagrees with the folding used to highlight the matched content.
 *
 * 创建使用 `Intl.Segmenter` 分词的分词器。
 *
 * 它用于所有语言，从而使索引词条、查询词条与用于高亮的匹配内容以相同方式规范化。
 *
 * 刻意不使用 Orama 内置的语言分词器：它们按语言编写的分隔正则会把字符集之外的字符丢弃或截断（非 ASCII
 * 拉丁词条、其他语言环境中的中日韩字符、土耳其语 `İ`），且其变音符号规范化会把 `ß` 改写为 `s`，与高亮匹配内容时使用的折叠不一致。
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
  const normalizedStopWords = stopWords
    ? new Set(stopWords.map((word) => normalizeWord(word)))
    : undefined

  return {
    language: language || FALLBACK_LANGUAGE,
    normalizationCache: new Map(),
    stopWords,
    tokenize: (raw: string): string[] => {
      // Match the behavior of the default Orama tokenizer for non-strings
      if (typeof raw !== 'string') return [raw]

      const normalized = raw.normalize('NFC')

      return [
        ...new Set(
          segmentWords(normalized, segmenter)
            .map((token) => normalizeWord(token))
            .filter((token) => token && WORD_CHAR_REGEXP.test(token))
            .filter((token) => !normalizedStopWords?.has(token)),
        ),
      ]
    },
  }
}

/**
 * Create an out-of-the-box tokenizer for the given language.
 *
 * Words are segmented with `Intl.Segmenter` for every language, falling back to
 * a regex based splitter when the API is unavailable.
 *
 * Tokens are lowercased and folded, and stop-words are removed, so that `Café`
 * matches `cafe`, `Straße` matches `straße`, `İptal` matches `iptal` and
 * `VuePress` matches `vuepress`.
 *
 * Since a word is only matched when the index and the query are tokenized the
 * same way, the tokenizer only depends on the language and the stop-words: an
 * index is always tokenized again with the tokenizer of its language when it is
 * restored, see `createIndex` and `decodeIndex`.
 *
 * 为给定语言创建开箱即用的分词器。
 *
 * 所有语言都使用 `Intl.Segmenter` 分词，该 API 不可用时回退到基于正则的拆分器。
 *
 * 词条会被转换为小写并折叠变音符号，同时移除停用词，因此 `Café` 能匹配 `cafe`、`Straße` 能匹配 `straße`、`İptal`
 * 能匹配 `iptal`，`VuePress` 也能匹配 `vuepress`。
 *
 * 由于只有索引与查询用相同方式分词时才能匹配，分词器只取决于语言与停用词：索引还原时始终会使用其语言对应的分词器重新分词，见 `createIndex` 与
 * `decodeIndex`。
 *
 * @example
 *   import { createTokenizer } from '@vuepress/plugin-orama'
 *
 *   createTokenizer('zh-CN').tokenize('中文内容') // ['中文', '内容']
 *   createTokenizer('tr-TR').tokenize('İptal') // ['iptal']
 *
 * @param language - Language of the locale (e.g. `zh-CN`) / 语言环境的语言（如 `zh-CN`）
 * @param stopWords - Stop-words of the language, provided by `@orama/stopwords`
 *   / 语言的停用词，由 `@orama/stopwords` 提供
 * @returns Orama tokenizer / Orama 分词器
 */
export const createTokenizer = (
  language: string,
  stopWords?: string[],
): SearchTokenizer => createSegmenterTokenizer(language, stopWords)
