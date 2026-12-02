/**
 * Built-in texts of the theme, which the theme options can override
 *
 * 主题的内置文案，主题配置项可以覆盖它们
 */
export interface ThemeLocaleText {
  /** Accessible label of the dark mode switch / 暗色模式切换的无障碍标签 */
  darkModeSwitchLabel: string

  /** Title of the switch when dark mode is active / 暗色模式生效时切换按钮的标题 */
  lightModeSwitchTitle: string

  /** Title of the switch when light mode is active / 亮色模式生效时切换按钮的标题 */
  darkModeSwitchTitle: string

  /** Accessible label of the mobile sidebar menu button / 移动端侧边栏菜单按钮的无障碍标签 */
  sidebarMenuLabel: string

  /** Label of the return to top action / 返回顶部操作的标签 */
  returnToTopLabel: string

  /** Accessible label of the language menu button / 语言菜单按钮的无障碍标签 */
  langMenuLabel: string

  /** Accessible label of the main navigation landmarks / 主导航区域的无障碍标签 */
  navMenuLabel: string

  /** Accessible label of the sidebar navigation landmark / 侧边栏导航地标的无障碍标签 */
  sidebarNavLabel: string

  /** Accessible label of the previous/next page navigation / 上一页与下一页导航的无障碍标签 */
  pagerLabel: string

  /** Accessible label of the mobile menu button / 移动端菜单按钮的无障碍标签 */
  mobileMenuLabel: string

  /** Accessible label of the overflow menu button / 溢出菜单按钮的无障碍标签 */
  extraMenuLabel: string

  /** Text of the skip to content link / 跳到正文链接的文本 */
  skipToContentLabel: string

  /** Text of the edit link / 编辑链接的文本 */
  editLinkText: string

  /** Label before the last updated time / 最后更新时间之前的标签 */
  lastUpdatedText: string

  /** Label before the contributors / 贡献者之前的标签 */
  contributorsText: string

  /** Label of the previous page link / 上一页链接的标签 */
  docFooterPrev: string

  /** Label of the next page link / 下一页链接的标签 */
  docFooterNext: string

  /** Title of the outline / 大纲的标题 */
  outlineLabel: string

  /** Title of the 404 page / 404 页面的标题 */
  notFoundTitle: string

  /** Quote of the 404 page / 404 页面的引言 */
  notFoundQuote: string

  /** Text of the home link on the 404 page / 404 页面首页链接的文本 */
  notFoundLinkText: string
}
