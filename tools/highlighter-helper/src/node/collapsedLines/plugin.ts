import type { Markdown } from 'vuepress/markdown'

import { resolveRenderedCodeLines } from '../utils/resolveRenderedCodeLines.js'
import type { MarkdownItCollapsedLinesOptions } from './options.js'
import { resolveCollapsedLines } from './resolveCollapsedLine.js'

/**
 * Add collapsed lines functionality to code blocks in markdown-it
 *
 * 为 markdown-it 中的代码块添加折叠行功能
 *
 * @example
 *   import { collapsedLines } from '@vuepress/highlighter-helper'
 *
 *   md.use(collapsedLines, {
 *     collapsedLines: 15,
 *     removeLastLine: false,
 *   })
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const collapsedLines = (
  md: Markdown,
  {
    collapsedLines: collapsedLinesOptions = 'disable',
    removeLastLine,
  }: MarkdownItCollapsedLinesOptions = {},
): void => {
  if (collapsedLinesOptions === 'disable') return

  const rawFence = md.renderer.rules.fence

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const token = tokens[index]
    // get token info
    const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''
    const code = rawFence(...args)

    // resolve collapsed-lines mark from token info
    const collapsedLinesInfo =
      resolveCollapsedLines(info) ?? collapsedLinesOptions

    if (collapsedLinesInfo === false) return code

    const lines = resolveRenderedCodeLines(
      code,
      token.content,
      Boolean(removeLastLine),
    ).length
    const startLines =
      typeof collapsedLinesInfo === 'number' ? collapsedLinesInfo : 15

    if (lines < startLines) return code

    const collapsedLinesCode = `<div class="vp-collapsed-lines" role="button" tabindex="0" aria-expanded="false" aria-label="Expand code block"></div>`
    const styles = `--vp-collapsed-lines:${startLines};`

    const finalCode = code
      .replace(/<\/div>$/u, `${collapsedLinesCode}</div>`)
      .replace(
        /"(?<lang>language-[^"]*?)"/u,
        '"$<lang> has-collapsed-lines collapsed"',
      )
      .replace(/^<div[^>]*>/u, (match) => {
        if (!match.includes('style='))
          return `${match.slice(0, -1)} style="${styles}">`

        return match.replace(/(?<style>style=")/u, `$<style>${styles}`)
      })

    return finalCode
  }
}
