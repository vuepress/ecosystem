import type { Tokenizer } from '@orama/orama'
import {
  FALLBACK_LANGUAGE,
  createSegmenter,
  foldToken,
  isSegmenterAvailable,
  segmentWords,
} from '@vuepress/search-helper/shared'

import { TOKENIZER_LANGUAGES, getOramaLanguage } from './language.js'

/**
 * Factory of an official tokenizer.
 *
 * The tokenizers of `@orama/tokenizers` are created with their default config,
 * which already targets the right language.
 *
 * 官方分词器的工厂函数。
 *
 * `@orama/tokenizers` 的分词器使用其默认配置创建，该配置已针对正确的语言。
 */
type TokenizerFactory = () => Tokenizer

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
 * JavaScript lowercases `İ` (U+0130) into `i` followed by a combining dot
 * above, which `foldToken` would leave unfolded, while folding it first would
 * yield uppercase `I` and be rejected by `foldToken`. Lowercasing it directly
 * keeps `İptal` and `iptal` identical, and the other diacritics are folded
 * after lowercasing.
 *
 * 规范化用于索引的单词词条。
 *
 * JavaScript 会将 `İ`（U+0130）转换为小写 `i` 加一个组合点，`foldToken` 无法再折叠它；而先折叠会得到大写的 `I`，被
 * `foldToken` 拒绝。直接将其转换为小写 `i` 可使 `İptal` 与 `iptal` 保持一致，其他变音符号则在转换为小写后折叠。
 *
 * @param word - Word token 单词词条
 * @returns Normalized token 规范化后的词条
 */
const normalizeWord = (word: string): string =>
  foldToken(word.replaceAll('İ', 'i').toLowerCase())

/**
 * Loaders of the tokenizers provided by `@orama/tokenizers`.
 *
 * They are imported dynamically because the module creates an `Intl.Segmenter`
 * at its top level, which throws when the API is not available (e.g. Firefox <
 * 125). A dynamic import defers that to the moment the tokenizer is actually
 * needed, and it is guarded by an availability check.
 *
 * `@orama/tokenizers` 提供的分词器的加载器。
 *
 * 它们被动态导入，因为该模块在顶层创建了 `Intl.Segmenter`，当该 API 不可用（如 Firefox <
 * 125）时会抛错。动态导入会将其推迟到真正需要分词器时，且会先做可用性检查。
 */
const TOKENIZER_LOADERS: Record<
  string,
  () => Promise<{ createTokenizer: TokenizerFactory }>
> = {
  japanese: () => import('@orama/tokenizers/japanese'),
  mandarin: () => import('@orama/tokenizers/mandarin'),
}

/** Already loaded official tokenizers. 已加载的官方分词器。 */
const tokenizerFactories = new Map<string, TokenizerFactory>()

/**
 * Load the official tokenizers required by the given languages.
 *
 * This is a best-effort preload: when a tokenizer can not be loaded, a generic
 * segmenter with equivalent behavior is used instead.
 *
 * 加载给定语言所需的官方分词器。
 *
 * 这是一个尽力而为的预加载：当分词器无法加载时，会改用行为等价的通用分词器。
 *
 * @example
 *   import { preloadTokenizers } from '@vuepress/plugin-orama'
 *
 *   await preloadTokenizers(['zh-CN', 'ja-JP'])
 *
 * @param languages - Languages of the indexes 索引的语言
 */
export const preloadTokenizers = async (
  languages: Iterable<string>,
): Promise<void> => {
  // `@orama/tokenizers` requires `Intl.Segmenter`
  if (!isSegmenterAvailable()) return

  const pending = new Set<string>()

  for (const language of languages) {
    const oramaLanguage = getOramaLanguage(language)

    if (
      oramaLanguage &&
      TOKENIZER_LANGUAGES.includes(oramaLanguage) &&
      !tokenizerFactories.has(oramaLanguage)
    )
      pending.add(oramaLanguage)
  }

  await Promise.all(
    [...pending].map(async (oramaLanguage) => {
      try {
        const { createTokenizer } = await TOKENIZER_LOADERS[oramaLanguage]()

        tokenizerFactories.set(oramaLanguage, createTokenizer)
      } catch {
        // Fall back to the generic segmenter, which behaves identically
      }
    }),
  )
}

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
 * @param language - Language tag 语言标签
 * @param stopWords - Stop-words of the language 语言的停用词
 * @returns Orama tokenizer Orama 分词器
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

      return [
        ...new Set(
          segmentWords(raw, segmenter)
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
 * @param language - Language of the locale (e.g. `zh-CN`) 语言环境的语言（如 `zh-CN`）
 * @param stopWords - Stop-words of the language, provided by `@orama/stopwords`
 *   语言的停用词，由 `@orama/stopwords` 提供
 * @returns Orama tokenizer Orama 分词器
 */
export const createTokenizer = (
  language: string,
  stopWords?: string[],
): SearchTokenizer => createSegmenterTokenizer(language, stopWords)
