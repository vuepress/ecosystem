import type { Markdown } from 'vuepress/markdown'
import { isFunction } from 'vuepress/shared'

import { resolveAttr } from '../utils/index.js'
import type {
  CodeBlockTitleRender,
  MarkdownItCodeBlockTitleOptions,
} from './options.js'

/**
 * Default title render function
 *
 * 默认标题渲染函数
 *
 * @param title - Code block title / 代码块标题
 * @param code - Original code block HTML / 原始代码块 HTML
 * @returns Code block HTML with title / 带标题的代码块 HTML
 */
const defaultTitleRender: CodeBlockTitleRender = (title, code) =>
  `\
<div class="vp-code-block-with-title">
  <div class="vp-code-block-title-bar" data-title="${title}">
    <span>${title}</span>
  </div>
  ${code}
</div>`

/**
 * Add code block title functionality to markdown-it
 *
 * 为 markdown-it 添加代码块标题功能
 *
 * @example
 *   import { codeBlockTitle } from '@vuepress/highlighter-helper'
 *
 *   md.use(codeBlockTitle, {
 *     codeBlockTitle: true,
 *   })
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const codeBlockTitle = (
  md: Markdown,
  {
    codeBlockTitle: codeBlockTitleOptions = true,
  }: MarkdownItCodeBlockTitleOptions = {},
): void => {
  if (codeBlockTitleOptions === false) return

  const titleRender: CodeBlockTitleRender = isFunction(codeBlockTitleOptions)
    ? codeBlockTitleOptions
    : // The title comes from the fence info, so it must be escaped before it
      // reaches the markup. A custom render function gets the raw title, and is
      // responsible for escaping it.
      (title, code): string =>
        defaultTitleRender(md.utils.escapeHtml(title), code)

  const rawFence = md.renderer.rules.fence

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const token = tokens[index]
    // Get the raw token info and unescape the resolved value only, so that an
    // entity-encoded quote inside the title is not parsed as an attribute
    // delimiter.
    const info = token.info?.trim() ?? ''
    const rawCode = rawFence(...args)
    const title = resolveAttr(info, 'title')
    const resolvedTitle = title ? md.utils.unescapeAll(title).trim() : ''

    if (!resolvedTitle) return rawCode

    return titleRender(resolvedTitle, rawCode)
  }
}
