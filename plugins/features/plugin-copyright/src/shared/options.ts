/**
 * Options of `@vuepress/plugin-copyright` shared by the Node and client side
 *
 * `@vuepress/plugin-copyright` 在 Node 与客户端之间共享的选项
 */
export interface CopyrightPluginSharedOptions {
  /**
   * Default author information
   *
   * 默认作者信息
   *
   * @default ''
   */
  author?: string

  /**
   * Default license information
   *
   * 默认协议信息
   *
   * @default ''
   */
  license?: string

  /**
   * Canonical hostname with base
   *
   * This is useful when your content are deployed in multiple places
   *
   * 首选域名与部署目录
   *
   * 当你在多个站点部署内容时很有用。
   */
  canonical?: string

  /**
   * Whether enabled globally
   *
   * 是否全局启用
   *
   * @default false
   */
  global?: boolean

  /**
   * Disable copy
   *
   * 禁用复制
   *
   * @default false
   */
  disableCopy?: boolean

  /**
   * Disable selection
   *
   * 禁用选择
   *
   * @default false
   */
  disableSelection?: boolean

  /**
   * Min length triggering copyright append
   *
   * 触发附加版权的最小长度
   *
   * @default 100
   */
  triggerLength?: number

  /**
   * Max length that allows to copy, 0 means unlimited
   *
   * 允许复制的最大字数，0 表示无限制
   *
   * @default 0
   */
  maxLength?: number
}
