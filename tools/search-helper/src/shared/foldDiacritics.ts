/** Regex matching one or more combining marks. 匹配一个或多个组合标记。 */
const COMBINING_MARKS_REGEXP = /^\p{M}+$/u

/** Regex matching an ASCII letter. 匹配 ASCII 字母。 */
const ASCII_LETTER_REGEXP = /^[A-Za-z]$/u

/**
 * Regex matching a Japanese voiced or semi-voiced sound mark.
 *
 * 匹配日语的浊音或半浊音标记。
 */
const JAPANESE_SOUND_MARKS_REGEXP = /[\u3099\u309A]/u

/**
 * Regex matching a character together with its combining marks.
 *
 * It also matches standalone combining marks, so that no character of a text is
 * skipped while folding it.
 *
 * 匹配一个字符及其组合标记。
 *
 * 同时匹配单独出现的组合标记，因此折叠文本时不会跳过任何字符。
 */
const GRAPHEME_REGEXP = /\P{M}\p{M}*|[\s\S]/gu

/**
 * Letters that do not decompose into a base letter followed by combining marks,
 * but are commonly typed without their stroke or ligature.
 *
 * 无法分解为“基础字母 + 组合标记”，但常会被省略其笔画或连写的字母。
 */
const STROKED_CHARS: Record<string, string> = Object.fromEntries([
  ['Æ', 'A'],
  ['æ', 'a'],
  ['Ð', 'D'],
  ['ð', 'd'],
  ['Đ', 'D'],
  ['đ', 'd'],
  ['Ħ', 'H'],
  ['ħ', 'h'],
  ['Ł', 'L'],
  ['ł', 'l'],
  ['Œ', 'O'],
  ['œ', 'o'],
  ['Ø', 'O'],
  ['ø', 'o'],
  ['Ŧ', 'T'],
  ['ŧ', 't'],
])

/**
 * Cache of already folded graphemes.
 *
 * Folding relies on Unicode decomposition, and the same graphemes (e.g. `é`)
 * are folded over and over again while indexing a site.
 *
 * 已折叠字形的缓存。
 *
 * 折叠依赖 Unicode 分解，索引站点时相同的字形（如 `é`）会被反复折叠。
 */
const foldedGraphemes = new Map<string, string>()

/**
 * Fold a single grapheme, e.g. `é` -> `e`.
 *
 * The grapheme is normalized to NFC first, so that a decomposed sequence such
 * as `e\u0301` folds like its precomposed form. A normalized grapheme made of a
 * single code point is folded when it decomposes into a single base character
 * followed by combining marks, or when it is a letter that is commonly written
 * without its stroke. Characters with other decompositions (e.g. `ﬁ`) are kept
 * as is.
 *
 * A grapheme that is not a single precomposed character is only folded when it
 * has an ASCII letter as its base, so that combining marks of other scripts
 * (e.g. the Arabic tanween) are kept instead of being stripped.
 *
 * Japanese voiced and semi-voiced sound marks are kept as well: they change the
 * consonant of a kana (e.g. `ハ` / `バ` / `パ`) and must not be stripped.
 *
 * 字形会先规范化为 NFC，因此像 `e\u0301`
 * 这样的分解序列会像其预组合形式一样折叠。规范化为单个码点的字形若分解为单个基础字符后跟组合标记，或属于书写时常省略笔画的字母，则会被折叠。其他分解形式的字形（如
 * `ﬁ`）保持不变。
 *
 * 不是单个预组合字符的字形只有在其基础字符为 ASCII 字母时才会折叠，从而保留其他文字的组合标记（如阿拉伯语的 tanween）。
 *
 * 日语的浊音与半浊音标记也会保留：它们会改变假名的辅音（如 `ハ` / `バ` / `パ`），不能被去除。
 *
 * @param grapheme - Grapheme to fold / 需要折叠的字形
 * @returns Folded grapheme / 折叠后的字形
 */
const foldGrapheme = (grapheme: string): string => {
  // A single ASCII code unit cannot carry combining marks
  if (grapheme.length === 1 && grapheme.charCodeAt(0) < 0x80) return grapheme

  const cached = foldedGraphemes.get(grapheme)

  if (cached !== undefined) return cached

  const normalized = grapheme.normalize('NFC')
  const decomposition = normalized.normalize('NFD')
  const base = String.fromCodePoint(decomposition.codePointAt(0)!)
  const marks = decomposition.slice(base.length)
  const hasOnlyCombiningMarks = COMBINING_MARKS_REGEXP.test(marks)
  const hasJapaneseSoundMarks = JAPANESE_SOUND_MARKS_REGEXP.test(marks)
  let folded: string

  if (
    normalized.length === 1 ||
    (normalized.length === 2 && normalized.codePointAt(0)! > 0xffff)
  ) {
    folded =
      marks && hasOnlyCombiningMarks && !hasJapaneseSoundMarks
        ? base
        : (STROKED_CHARS[normalized] ?? normalized)
  } else {
    folded =
      marks &&
      hasOnlyCombiningMarks &&
      !hasJapaneseSoundMarks &&
      ASCII_LETTER_REGEXP.test(base)
        ? base
        : normalized
  }

  foldedGraphemes.set(grapheme, folded)

  return folded
}

/**
 * Fold the diacritics of a text, so that `Café` and `cafe` are indexed and
 * searched identically.
 *
 * Folding is applied grapheme by grapheme. Ordinary Latin precomposed text made
 * of single-code-unit letters such as `Café` keeps its UTF-16 length, but the
 * length is not preserved in general: multi-code-unit graphemes can collapse
 * (e.g. `Cafe\u0301` becomes `Cafe` and `é\u0302` becomes `e`). Offsets
 * computed on a folded text therefore cannot be assumed to match offsets in the
 * original text; use `foldText` to map them back.
 *
 * Japanese voiced and semi-voiced kana are preserved, so `バグ` keeps its sound
 * mark and does not become the unrelated `ハク`.
 *
 * 折叠文本中的变音符号，使 `Café` 与 `cafe` 在索引与搜索时完全一致。
 *
 * 折叠会逐字形进行。由单个编码单元字母组成的普通拉丁预组合文本（如 `Café`）会保持 UTF-16
 * 长度，但长度并不总能保持不变：由多个编码单元组成的字形可能折叠为更短的基础字符（例如 `Cafe\u0301` 变为 `Cafe`，`é\u0302`
 * 变为 `e`）。因此不能假定折叠后文本的偏移量与原文本一致：需要映射回去时请使用 `foldText`。
 *
 * 日语浊音与半浊音假名保持不变，因此 `バグ` 会保留其音标，不会变成无关的 `ハク`。
 *
 * @example
 *   import { foldDiacritics } from '@vuepress/search-helper/shared'
 *
 *   foldDiacritics('Café') // 'Cafe'
 *
 * @param text - Text to fold / 需要折叠的文本
 * @returns Folded text / 折叠后的文本
 */
export const foldDiacritics = (text: string): string =>
  text.replaceAll(GRAPHEME_REGEXP, foldGrapheme)

/**
 * Fold the diacritics of a text before lowercasing it, and map each UTF-16 code
 * unit of the result back to its original grapheme range.
 *
 * Folding is applied before lowercasing, so that a character such as `İ` folds
 * to `I` and then to `i` without changing the offsets. Decomposed sequences
 * such as `Cafe\u0301` fold to the same text as their precomposed form, and the
 * returned offsets still cover the whole original grapheme.
 *
 * The `starts` and `ends` arrays have one entry per UTF-16 code unit of the
 * folded, lowercased text. `starts[index]` is the original start offset of the
 * grapheme that produced the character at `index`, and `ends[index]` is its
 * original end offset (exclusive). A match `[start, end)` in the folded text
 * corresponds to `original.slice(starts[start], ends[end - 1])`.
 *
 * 在转换为小写之前折叠文本的变音符号，并将结果中每个 UTF-16 编码单元映射回原文本的字形范围。
 *
 * 折叠先于小写转换，因此像 `İ` 这样的字符会先折叠为 `I` 再转换为 `i`，且不会改变偏移量。像 `Cafe\u0301`
 * 这样的分解序列会与预组合形式折叠为相同文本，返回的偏移量仍覆盖整个原始字形。
 *
 * `starts` 与 `ends` 数组的每一项对应折叠并小写后文本中的一个 UTF-16 编码单元。`starts[index]` 是生成
 * `index` 处字符的原始字形起始偏移，`ends[index]` 是其原始结束偏移（不含）。折叠文本中的匹配 `[start, end)` 对应
 * `original.slice(starts[start], ends[end - 1])`。
 *
 * @param text - Text to fold and lowercase / 需要折叠并转换为小写的文本
 * @returns Folded and lowercased text with its offset mapping / 折叠并小写后的文本及其偏移映射
 */
export const foldText = (
  text: string,
): { text: string; starts: number[]; ends: number[] } => {
  const chunks: { folded: string; start: number; end: number }[] = []

  for (const match of text.matchAll(GRAPHEME_REGEXP)) {
    const [grapheme] = match
    const start = match.index ?? 0

    chunks.push({
      folded: foldGrapheme(grapheme),
      start,
      end: start + grapheme.length,
    })
  }

  const foldedText = chunks.map(({ folded }) => folded).join('')
  const loweredText = foldedText.toLowerCase()
  const starts: number[] = []
  const ends: number[] = []

  // Lowercasing keeps the length once `İ` has been folded, so offsets can be
  // reused as is. Fall back to lowercasing per grapheme if a character expands.
  if (loweredText.length === foldedText.length) {
    for (const { folded, start, end } of chunks) {
      for (const _ of folded.split('')) {
        starts.push(start)
        ends.push(end)
      }
    }
  } else {
    for (const { folded, start, end } of chunks) {
      const lowered = folded.toLowerCase()

      for (const _ of lowered.split('')) {
        starts.push(start)
        ends.push(end)
      }
    }
  }

  return { text: loweredText, starts, ends }
}
