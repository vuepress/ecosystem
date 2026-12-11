/**
 * Base nav item, displayed as an icon and a text
 *
 * 基础导航条目，显示为图标与文本
 */
export interface NavItemOptions {
  /**
   * The icon of the item
   *
   * It can be omitted for a link item: the theme falls back to the `icon`
   * frontmatter field of the linked page.
   *
   * 条目图标
   *
   * 链接条目可以省略：主题会回退到目标页面的 `icon` frontmatter 字段。
   */
  icon?: string

  /**
   * The text of the item
   *
   * It can be omitted for a link item: the theme falls back to the title of the
   * linked page, and then to the link itself.
   *
   * 条目文本
   *
   * 链接条目可以省略：主题会回退到目标页面的标题，再回退到链接本身。
   */
  text?: string

  /** The aria label of the item / 条目的无障碍标签 */
  ariaLabel?: string
}

/**
 * Options for `<AutoLink>`
 *
 * `<AutoLink>` 的配置项
 */
export interface AutoLinkOptions extends NavItemOptions {
  /** Link of item / 条目链接 */
  link: string

  /** Rel of `<a>` tag / `<a>` 标签的 rel 属性 */
  rel?: string

  /** Target of `<a>` tag / `<a>` 标签的 target 属性 */
  target?: string

  /** Regexp mode to be active / 激活时匹配的正则表达式 */
  activeMatch?: string

  /** Whether it's active only when exact match / 是否仅在完全匹配时激活 */
  exact?: boolean
}
