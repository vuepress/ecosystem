import type { LocaleConfig } from 'vuepress'

import type { MarkdownPreviewPluginLocaleData } from '../shared/index.js'

/**
 * Options of the markdown preview plugin
 *
 * Markdown 预览插件的选项
 */
export interface MarkdownPreviewPluginOptions {
  /**
   * Localization config for preview component
   *
   * 预览组件的本地化配置
   */
  locales?: LocaleConfig<MarkdownPreviewPluginLocaleData>
}
