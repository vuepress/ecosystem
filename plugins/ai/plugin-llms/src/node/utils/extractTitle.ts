const MARKDOWN_TITLE_REGEXP = /^#[^#][\s]*(?<title>.+?)#*?$/mu

/**
 * Extract the title from a markdown string
 *
 * The title is the first line starting with a single `#` character, and the
 * closing `#` characters are trimmed away.
 *
 * 从 Markdown 字符串中提取标题
 *
 * 标题是第一个以单个 `#` 字符开头的行，结尾的 `#` 字符会被去除。
 *
 * @example
 *   extractTitle('# Hello\n\nSome content') // 'Hello'
 *
 * @param markdown - Markdown content to extract the title from / 用于提取标题的
 *   Markdown 内容
 * @returns Extracted title, or `undefined` when not found / 提取的标题，未找到时为
 *   `undefined`
 */
export const extractTitle = (markdown: string): string | undefined =>
  MARKDOWN_TITLE_REGEXP.exec(markdown)?.groups?.title.trim()
