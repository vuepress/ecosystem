import type { LLMPage, LLMState } from '../types.js'
import { generateLink } from './generateLink.js'

/**
 * Generate a Markdown table of contents link for a page
 *
 * The entry looks like `- [title](path): description`, and the description is
 * omitted when it is auto-generated or empty.
 *
 * 为页面生成 Markdown 格式的目录链接
 *
 * 条目形如 `- [title](path): description`，当描述是自动生成或为空时会被省略。
 *
 * @example
 *   const tocLink = generateTOCLink(page, state)
 *
 * @param page - LLM page to generate the link for / 用于生成链接的 LLM 页面
 * @param state - LLM generation state / LLM 生成状态
 * @returns Formatted TOC entry as a Markdown list item / 格式化的 Markdown 列表项目录条目
 */
export const generateTOCLink = (page: LLMPage, state: LLMState): string => {
  const { description } = page.frontmatter
  const { autoDesc } = page.data
  const path = generateLink(page.htmlFilePathRelative, state)

  return `- [${page.title}](${path})${description && !autoDesc ? `: ${description.trim()}` : ''}\n`
}
