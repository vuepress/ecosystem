import type { LocaleConfig } from 'vuepress/shared'

import type { ReadingTimePluginLocaleData } from '../shared/index.js'

/**
 * Reading time plugin options
 *
 * 阅读时间插件选项
 */
export interface ReadingTimePluginOptions {
  /**
   * Reading speed (words per minute)
   *
   * 每分钟阅读的字数
   *
   * @default 300
   */
  wordsPerMinute?: number

  /**
   * Locales config
   *
   * 多语言选项
   *
   * @default The built-in locale data
   * @see https://ecosystem.vuepress.dev/plugins/reading-time.html#locales
   * @see https://ecosystem.vuepress.dev/plugins/zh/reading-time.html#locales
   */
  locales?: LocaleConfig<ReadingTimePluginLocaleData>

  // TODO: Remove in 2.0.0 stable
  /**
   * Reading speed (words per minute)
   *
   * 每分钟阅读的字数
   *
   * @deprecated Use `wordsPerMinute` instead. It logs a warning and will be
   *   removed in 2.0.0 stable; it stays compatible during the 2.0 rc series.
   *
   * 已弃用，请改用 `wordsPerMinute`。它会打印一条警告，并将在 2.0.0 stable 中移除，在 2.0 rc 系列期间保持兼容。
   */
  wordPerMinute?: number
}
