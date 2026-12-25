import type { PluginSimple } from '@mdit/helper'
import { container } from '@mdit/plugin-container'

/**
 * `v-pre` container support plugin
 *
 * `v-pre` 容器支持插件
 *
 * @example
 *   import { vPre } from '@vuepress/plugin-markdown-ext'
 *
 *   md.use(vPre)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const vPre: PluginSimple = (md) => {
  container(md, {
    name: 'v-pre',
    openRenderer: () => `<div v-pre>\n`,
    closeRenderer: () => '</div>\n',
  })
}
