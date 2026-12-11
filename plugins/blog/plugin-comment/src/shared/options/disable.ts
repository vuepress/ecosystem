import type { BaseCommentPluginOptions } from './base.js'

/**
 * No comment plugin options
 *
 * 禁用评论插件选项
 */
export interface NoCommentPluginOptions extends BaseCommentPluginOptions {
  /**
   * Comment provider
   *
   * 评论服务
   */
  provider?: 'None'
  /**
   * Comments are disabled, so this option is never accepted
   *
   * 评论已被禁用，因此不接受此选项
   */
  comment?: never
}
