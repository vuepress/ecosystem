import type { PluginWithOptions } from '@mdit/helper'
import type { MarkdownItAlertOptions as _MarkdownItAlertOptions } from '@mdit/plugin-alert'
import { alert as _alert } from '@mdit/plugin-alert'
import type { ExactLocaleConfig } from '@vuepress/helper'
import { ensureLeadingSlash } from '@vuepress/helper'
import type { MarkdownEnv } from 'vuepress/markdown'
import { resolveLocalePath } from 'vuepress/shared'

import type { MarkdownHintPluginLocaleData } from './options.js'

/**
 * Options of the GFM alert markdown-it plugin
 *
 * GFM 警告 markdown-it 插件的选项
 */
export type MarkdownItAlertOptions =
  ExactLocaleConfig<MarkdownHintPluginLocaleData>

/**
 * GFM alert markdown-it plugin
 *
 * GFM 警告 markdown-it 插件
 *
 * @example
 *   import { alert } from '@vuepress/plugin-markdown-hint'
 *
 *   md.use(alert, {
 *     '/': {
 *       important: 'Important',
 *       info: 'Info',
 *       note: 'Note',
 *       tip: 'Tips',
 *       warning: 'Warning',
 *       caution: 'Caution',
 *       details: 'Details',
 *     },
 *     '/zh/': {
 *       important: '重要',
 *       info: '相关信息',
 *       note: '注',
 *       tip: '提示',
 *       warning: '注意',
 *       caution: '警告',
 *       details: '详情',
 *     },
 *   })
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const alert: PluginWithOptions<MarkdownItAlertOptions> = (
  md,
  options = {},
) => {
  md.use(_alert, {
    alertNames: ['important', 'note', 'tip', 'warning', 'caution', 'info'],
    openRenderer: (tokens, index) =>
      `<div class="hint-container ${tokens[index].markup}">\n`,
    titleRenderer: (tokens, index, _options, env: MarkdownEnv = {}) => {
      const type = tokens[index].markup
      const relativePath = ensureLeadingSlash(env.filePathRelative ?? '')
      const localePath = resolveLocalePath(options, relativePath)

      return `\
<p class="hint-container-title">${md.utils.escapeHtml(
        options[localePath]?.[type as keyof MarkdownHintPluginLocaleData] ||
          type,
      )}</p>
`
    },
    closeRenderer: () => '</div>\n',
    deep: true,
  })
}
