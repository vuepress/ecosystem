// last updated --------------------------------------------------------------

/** The last updated options / 最后更新选项 */
export interface LastUpdatedOptions {
  /** Set custom last updated text / 自定义最后更新文本 */
  text?: string

  /** Set options for last updated time formatting / 最后更新时间格式化选项 */
  formatOptions?: Intl.DateTimeFormatOptions & { forceLocale?: boolean }
}
// not found -----------------------------------------------------------------

/** The 404 page options / 404 页面选项 */
export interface NotFoundOptions {
  /** Set custom not found message / 自定义未找到消息 */
  title?: string

  /** Set custom not found description / 自定义未找到描述 */
  quote?: string

  /** Target of the home link / 首页链接目标 */
  link?: string

  /**
   * Accessible label of the home link, the visible text of the link is used
   * when it is not set
   *
   * 首页链接的无障碍标签，未设置时使用链接的可见文本
   */
  linkLabel?: string

  /** Set custom home link text / 自定义首页链接文本 */
  linkText?: string

  /** The 404 code / 404 代码 */
  code?: string
}
