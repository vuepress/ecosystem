import type { PageFrontmatter } from 'vuepress/shared'

/**
 * Frontmatter of `@vuepress/plugin-copyright`
 *
 * `@vuepress/plugin-copyright` 的 Frontmatter
 */
export interface CopyrightPluginFrontmatter extends PageFrontmatter {
  /**
   * Whether to enable copyright for the current page, or the copy options of
   * the current page
   *
   * 是否为当前页面启用版权，或当前页面的复制选项
   *
   * @default undefined
   */
  copy?:
    | boolean
    | {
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
}
