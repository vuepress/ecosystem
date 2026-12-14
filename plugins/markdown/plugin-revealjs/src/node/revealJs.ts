import type { PluginSimple } from '@mdit/helper'
import { uml } from '@mdit/plugin-uml'
import { encodeData } from '@vuepress/helper'

/**
 * Markdown-it plugin for reveal.js presentation
 *
 * 用于 reveal.js 演示的 markdown-it 插件
 *
 * @example
 *   import { revealJs } from '@vuepress/plugin-revealjs'
 *   import markdownIt from 'markdown-it'
 *
 *   const md = markdownIt()
 *   md.use(revealJs)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const revealJs: PluginSimple = (md) => {
  md.use(uml, {
    name: 'revealjs',
    open: 'slidestart',
    close: 'slideend',
    renderer: (tokens, index) => {
      const token = tokens[index]
      const { content, info } = token

      return `<RevealJs code="${encodeData(content)}" theme="${md.utils.escapeHtml(
        info.trim() || 'auto',
      )}"></RevealJs>`
    },
  })
}
