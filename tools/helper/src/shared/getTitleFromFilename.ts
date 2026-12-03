const EN_PREPOSITION = new Set([
  'and',
  'or',
  'in',
  'on',
  'with',
  'by',
  'for',
  'at',
  'about',
  'under',
  'of',
  'to',
  'the',
  'into',
])

/**
 * Get a title from a file or directory name
 *
 * The dashes and underscores are replaced by spaces, the camel case words are
 * split, and every word is capitalized except the English prepositions that are
 * not the first word, so `'getting-started_guide'` becomes `'Getting Started
 * Guide'` and `'how-to-use-VuePress'` becomes `'How to Use Vue Press'`.
 *
 * 从文件或目录名中获取标题
 *
 * 短横线与下划线会被替换为空格，驼峰词会被拆分，除首词外每个单词首字母大写，但英语介词保持小写，例如 `'getting-started_guide'`
 * 会变成 `'Getting Started Guide'`，`'how-to-use-VuePress'` 会变成 `'How to Use Vue
 * Press'`。
 *
 * @example
 *   getTitleFromFilename('getting-started') // 'Getting Started'
 *   getTitleFromFilename('how-to-use-VuePress') // 'How to Use Vue Press'
 *
 * @param filename - Name of the file or directory / 文件或目录名
 * @returns The title / 标题
 */
export const getTitleFromFilename = (filename: string): string => {
  const words = filename
    .replaceAll(/[-_]/gu, ' ')
    .replaceAll(
      /(?<prefix>^|[^A-Z])(?<upper>[A-Z])/gu,
      (_all, prefix: string, upper: string) =>
        `${prefix} ${upper.toLowerCase()}`,
    )
    .replaceAll(/ +/gu, ' ')
    .trim()
    .split(' ')

  return words
    .map((word, index) =>
      EN_PREPOSITION.has(word) && index !== 0
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ')
}
