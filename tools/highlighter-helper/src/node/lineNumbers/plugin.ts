import type { Markdown } from 'vuepress/markdown'

import { resolveRenderedCodeLines } from '../utils/resolveRenderedCodeLines.js'
import type { MarkdownItLineNumbersOptions } from './options.js'
import { resolveLineNumbers } from './resolveLineNumbers.js'

/**
 * Add line numbers to code blocks in markdown-it
 *
 * 为 markdown-it 中的代码块添加行号
 *
 * @example
 *   import { lineNumbers } from '@vuepress/highlighter-helper'
 *
 *   md.use(lineNumbers, {
 *     lineNumbers: true,
 *     removeLastLine: false,
 *   })
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const lineNumbers = (
  md: Markdown,
  {
    lineNumbers: lineNumberOptions = true,
    removeLastLine,
    resolveLineNumbers: customResolveLineNumbers,
  }: MarkdownItLineNumbersOptions = {},
): void => {
  if (lineNumberOptions === 'disable') return

  const rawFence = md.renderer.rules.fence

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const token = tokens[index]
    // get token info
    const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''
    const rawCode = rawFence(...args)

    // resolve line-numbers mark from token info before touching the rendered code
    const tokenLineNumbers =
      customResolveLineNumbers?.(info) ?? resolveLineNumbers(info)

    if (tokenLineNumbers === false) return rawCode
    if (tokenLineNumbers == null && lineNumberOptions === false) return rawCode

    const lines = resolveRenderedCodeLines(
      rawCode,
      token.content,
      Boolean(removeLastLine),
    )

    const lineNumbersInfo =
      tokenLineNumbers ??
      (typeof lineNumberOptions === 'number'
        ? lines.length >= lineNumberOptions
        : lineNumberOptions)

    if (lineNumbersInfo === false) return rawCode

    const startNumbers =
      typeof lineNumbersInfo === 'number' ? lineNumbersInfo - 1 : 0
    const lineNumbersStyle = `style="counter-reset:line-number ${startNumbers}"`

    const lineNumbersCode = Array.from({ length: lines.length })
      .fill('<div class="line-number"></div>')
      .join('')

    const lineNumbersWrapperCode = `<div class="vp-line-numbers" aria-hidden="true" ${lineNumbersStyle}>${lineNumbersCode}</div>`

    const finalCode = rawCode
      .replace(/<\/div>$/u, `${lineNumbersWrapperCode}</div>`)
      .replace(/"(?<lang>language-[^"]*?)"/u, '"$<lang> line-numbers-mode"')

    return finalCode
  }
}
