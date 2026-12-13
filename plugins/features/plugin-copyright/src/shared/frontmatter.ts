import type { PageFrontmatter } from 'vuepress/shared'

/**
 * Copyright options in page frontmatter
 *
 * 页面 frontmatter 中的版权选项
 */
export interface CopyrightFrontmatterOptions {
  /**
   * Min length triggering copyright append
   *
   * 触发附加版权的最小长度
   *
   * @default 100
   */
  triggerLength?: number

  /**
   * Max length that allows to copy
   *
   * 0 means unlimited
   *
   * 允许复制的最大长度
   *
   * 0 表示无限制
   *
   * @default 0
   */
  maxLength?: number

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
}

/**
 * Copyright plugin frontmatter
 *
 * 版权插件 frontmatter
 */
export interface CopyrightPluginFrontmatter extends PageFrontmatter {
  /**
   * Whether to enable the plugin for the current page, or the page-level
   * copyright options
   *
   * Set it to `true` to enable the plugin on the current page, or `false` to
   * disable it when the plugin is enabled globally.
   *
   * 是否为当前页面启用插件，或页面的版权选项
   *
   * 设置为 `true` 可在当前页面启用插件；当插件全局启用时，设置为 `false` 可在当前页面禁用它。
   *
   * @default false
   */
  copyright?: boolean | CopyrightFrontmatterOptions

  /**
   * Deprecated alias of `copyright`
   *
   * It is kept for backward compatibility. `copyright` takes precedence when
   * both are set.
   *
   * `copyright` 的已废弃别名
   *
   * 它仅为向后兼容保留。两者同时设置时，`copyright` 优先。
   *
   * @deprecated Use `copyright` instead / 请改用 `copyright`
   */
  copy?: boolean | CopyrightFrontmatterOptions
}
