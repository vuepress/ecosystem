import type { LocaleConfig } from 'vuepress/shared'

import type { CopyCodePluginLocaleData } from '../shared/index.js'

/**
 * Options of `@vuepress/plugin-copy-code`
 *
 * `@vuepress/plugin-copy-code` 的选项
 */
export interface CopyCodePluginOptions {
  /**
   * Code block selector
   *
   * 代码块选择器
   *
   * @default '[vp-content] div[class*="language-"] pre'
   */
  selector?: string[] | string

  /**
   * Prompt message display time
   *
   * Setting it to `0` will disable the hint.
   *
   * 提示消息显示时间
   *
   * 设置为 `0` 会禁用提示。
   *
   * @default 2000
   */
  duration?: number

  /**
   * Whether to display on the mobile side
   *
   * 是否展示在移动端
   *
   * @default false
   */
  showInMobile?: boolean

  /**
   * When copying code, selecting to ignore nodes in the code block will result
   * in the text content of the selected nodes not being copied.
   *
   * 复制代码时，选择忽略代码块中的节点，被选中的节点文本内容将不会被复制
   *
   * @default ''
   */
  ignoreSelector?: string[] | string

  /**
   * Locale config
   *
   * 国际化配置
   *
   * @default {}
   */
  locales?: LocaleConfig<CopyCodePluginLocaleData>

  /**
   * Whether to copy inline code content when double click.
   *
   * 是否在双击时复制内联代码内容
   *
   * - Boolean: Whether to copy inline code content when double click.
   * - String | string[]: The selector of inline code.
   * - Boolean: 是否在双击时复制内联代码内容
   * - String | string[]: 内联代码的选择器
   *
   * @default false
   */
  inline?: string[] | boolean | string
}
