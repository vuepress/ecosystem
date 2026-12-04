import type { MarkdownPluginsOptions, ThemePluginsOptions } from './plugins.js'

/**
 * The deprecated options of the classic theme
 *
 * The theme still accepts them to make the migration from the classic theme
 * smooth: every option is normalized to its replacement at build time and
 * reports a deprecation warning.
 *
 * Classic 主题已废弃的配置项
 *
 * 为了方便迁移，主题仍然接受它们：每个配置项都会在构建期归一化为对应的替代配置项，并报告弃用警告。
 */
export interface ClassicThemeOptions {
  /**
   * Color mode of the classic theme, use `appearance` instead
   *
   * Classic 主题的颜色模式，请改用 `appearance`
   *
   * @deprecated Use `appearance` instead. / 请改用 `appearance`。
   */
  colorMode?: 'auto' | 'dark' | 'light'

  /**
   * Whether to show the color mode switch of the classic theme, use
   * `appearance` instead
   *
   * Classic 主题是否显示颜色模式切换，请改用 `appearance`
   *
   * @deprecated Use `appearance` instead. / 请改用 `appearance`。
   */
  colorModeSwitch?: boolean

  /**
   * Home path of the classic theme, use `logoLink` and `notFound.link` instead
   *
   * Classic 主题的首页路径，请改用 `logoLink` 与 `notFound.link`
   *
   * @deprecated Use `logoLink` and `notFound.link` instead. / 请改用 `logoLink` 与
   *   `notFound.link`。
   */
  home?: string

  /**
   * Navbar label of the classic theme, use `navMenuLabel` instead
   *
   * Classic 主题的导航栏标签，请改用 `navMenuLabel`
   *
   * @deprecated Use `navMenuLabel` instead. / 请改用 `navMenuLabel`。
   */
  navbarLabel?: string | null

  /**
   * Page navbar label of the classic theme, use `navMenuLabel` instead
   *
   * Classic 主题的页面导航栏标签，请改用 `navMenuLabel`
   *
   * @deprecated Use `navMenuLabel` instead. / 请改用 `navMenuLabel`。
   */
  pageNavbarLabel?: string | null

  /**
   * Dark logo of the classic theme, use `logo: { light, dark }` instead
   *
   * Classic 主题的暗色 Logo，请改用 `logo: { light, dark }`
   *
   * @deprecated Use `logo: { light, dark }` instead. / 请改用 `logo: { light, dark
   *   }`。
   */
  logoDark?: string | null

  /**
   * Logo alt of the classic theme, use `logo.alt` instead
   *
   * Classic 主题的 Logo 替代文本，请改用 `logo.alt`
   *
   * @deprecated Use `logo.alt` instead. / 请改用 `logo.alt`。
   */
  logoAlt?: string | null

  /**
   * Repository link of the classic theme, use `socialLinks` instead
   *
   * Classic 主题的仓库链接，请改用 `socialLinks`
   *
   * @deprecated Use `socialLinks` instead. / 请改用 `socialLinks`。
   */
  repo?: string | null

  /**
   * Repository label of the classic theme, use `socialLinks[*].ariaLabel`
   * instead
   *
   * Classic 主题的仓库标签，请改用 `socialLinks[*].ariaLabel`
   *
   * @deprecated Use `socialLinks[*].ariaLabel` instead. / 请改用
   *   `socialLinks[*].ariaLabel`。
   */
  repoLabel?: string

  /**
   * Language menu text of the classic theme, use `langMenuLabel` instead
   *
   * Classic 主题的语言菜单文案，请改用 `langMenuLabel`
   *
   * @deprecated Use `langMenuLabel` instead. / 请改用 `langMenuLabel`。
   */
  selectLanguageText?: string

  /**
   * Language menu aria label of the classic theme, use `langMenuLabel` instead
   *
   * Classic 主题的语言菜单无障碍标签，请改用 `langMenuLabel`
   *
   * @deprecated Use `langMenuLabel` instead. / 请改用 `langMenuLabel`。
   */
  selectLanguageAriaLabel?: string

  /**
   * Language menu name of the classic theme, use `locales.<locale>.label`
   * instead
   *
   * Classic 主题的语言菜单名称，请改用 `locales.<locale>.label`
   *
   * @deprecated Use `locales.<locale>.label` instead. / 请改用
   *   `locales.<locale>.label`。
   */
  selectLanguageName?: string

  /**
   * Sidebar depth of the classic theme, use `@vuepress/plugin-toc` instead
   *
   * Classic 主题的侧边栏深度，请改用 `@vuepress/plugin-toc`
   *
   * @deprecated The theme no longer renders the page headers in the sidebar. Use
   *   `@vuepress/plugin-toc` instead. / 主题不再在侧边栏中渲染页面标题，请改用
   *   `@vuepress/plugin-toc`。
   */
  sidebarDepth?: number

  /**
   * Edit link text of the classic theme, use `editLink.text` instead
   *
   * Classic 主题的编辑链接文案，请改用 `editLink.text`
   *
   * @deprecated Use `editLink.text` instead. / 请改用 `editLink.text`。
   */
  editLinkText?: string

  /**
   * Edit link pattern of the classic theme, use `editLink.pattern` instead
   *
   * Classic 主题的编辑链接模式，请改用 `editLink.pattern`
   *
   * @deprecated Use `editLink.pattern` instead. / 请改用 `editLink.pattern`。
   */
  editLinkPattern?: string

  /**
   * Documentation repository of the classic theme, use `getEditLinkPattern`
   * instead
   *
   * Classic 主题的文档仓库，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsRepo?: string

  /**
   * Documentation branch of the classic theme, use `getEditLinkPattern` instead
   *
   * Classic 主题的文档分支，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsBranch?: string

  /**
   * Documentation directory of the classic theme, use `getEditLinkPattern`
   * instead
   *
   * Classic 主题的文档目录，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsDir?: string

  /**
   * Last updated text of the classic theme, use `lastUpdated.text` instead
   *
   * Classic 主题的最后更新文案，请改用 `lastUpdated.text`
   *
   * @deprecated Use `lastUpdated.text` instead. / 请改用 `lastUpdated.text`。
   */
  lastUpdatedText?: string

  /**
   * 404 page back home text of the classic theme, use `notFound.linkText`
   * instead
   *
   * Classic 主题 404 页面的返回文案，请改用 `notFound.linkText`
   *
   * @deprecated Use `notFound.linkText` instead. / 请改用 `notFound.linkText`。
   */
  backToHome?: string

  /**
   * External link label of the classic theme, the theme always appends the
   * external link icon
   *
   * Classic 主题的外链标签，主题总是追加外部链接图标
   *
   * @deprecated Use `externalLinkIcon` instead. / 请改用 `externalLinkIcon`。
   */
  openInNewWindow?: string

  /**
   * Color mode switch label of the classic theme, use `darkModeSwitchLabel`
   * instead
   *
   * Classic 主题的颜色模式切换标签，请改用 `darkModeSwitchLabel`
   *
   * @deprecated Use `darkModeSwitchLabel` instead. / 请改用 `darkModeSwitchLabel`。
   */
  toggleColorMode?: string

  /**
   * Sidebar toggle label of the classic theme, use `sidebarMenuLabel` instead
   *
   * Classic 主题的侧边栏切换标签，请改用 `sidebarMenuLabel`
   *
   * @deprecated Use `sidebarMenuLabel` instead. / 请改用 `sidebarMenuLabel`。
   */
  toggleSidebar?: string

  /**
   * Previous page label of the classic theme, use `docFooter.prev` instead
   *
   * Classic 主题的上一页标签，请改用 `docFooter.prev`
   *
   * @deprecated Use `docFooter.prev` instead. / 请改用 `docFooter.prev`。
   */
  prev?: string | false

  /**
   * Next page label of the classic theme, use `docFooter.next` instead
   *
   * Classic 主题的下一页标签，请改用 `docFooter.next`
   *
   * @deprecated Use `docFooter.next` instead. / 请改用 `docFooter.next`。
   */
  next?: string | false
}

/**
 * The deprecated plugin options of the classic theme
 *
 * They are moved to the matching `markdownPlugins` entry at build time and
 * report a deprecation warning.
 *
 * Classic 主题已废弃的插件配置项
 *
 * 它们会在构建期移动到对应的 `markdownPlugins` 配置项，并报告弃用警告。
 */
export interface ClassicThemePluginsOptions {
  /**
   * The Markdown extension plugin options of the classic theme, use
   * `markdownPlugins.ext` instead
   *
   * Classic 主题的 Markdown 扩展插件配置项，请改用 `markdownPlugins.ext`
   *
   * @deprecated Use `markdownPlugins.ext` instead. / 请改用 `markdownPlugins.ext`。
   */
  markdownExt?: MarkdownPluginsOptions['ext']

  /**
   * The hint plugin options of the classic theme, use `markdownPlugins.hint`
   * instead
   *
   * Classic 主题的提示插件配置项，请改用 `markdownPlugins.hint`
   *
   * @deprecated Use `markdownPlugins.hint` instead. / 请改用
   *   `markdownPlugins.hint`。
   */
  markdownHint?: MarkdownPluginsOptions['hint']

  /**
   * The raw text plugin options of the classic theme, use `markdownPlugins.raw`
   * instead
   *
   * Classic 主题的原始文本插件配置项，请改用 `markdownPlugins.raw`
   *
   * @deprecated Use `markdownPlugins.raw` instead. / 请改用
   *   `markdownPlugins.raw`。
   */
  markdownRaw?: MarkdownPluginsOptions['raw']

  /**
   * The tab plugin options of the classic theme, use `markdownPlugins.tab`
   * instead
   *
   * Classic 主题的标签页插件配置项，请改用 `markdownPlugins.tab`
   *
   * @deprecated Use `markdownPlugins.tab` instead. / 请改用
   *   `markdownPlugins.tab`。
   */
  markdownTab?: MarkdownPluginsOptions['tab']

  /**
   * The links check plugin options of the classic theme, use
   * `markdownPlugins.linksCheck` instead
   *
   * Classic 主题的死链检测插件配置项，请改用 `markdownPlugins.linksCheck`
   *
   * @deprecated Use `markdownPlugins.linksCheck` instead. / 请改用
   *   `markdownPlugins.linksCheck`。
   */
  linksCheck?: MarkdownPluginsOptions['linksCheck']

  /**
   * The hint plugin options of the classic theme, use `markdownPlugins.hint`
   * instead
   *
   * Classic 主题的提示插件配置项，请改用 `markdownPlugins.hint`
   *
   * @deprecated Use `markdownPlugins.hint` instead. / 请改用
   *   `markdownPlugins.hint`。
   */
  hint?: MarkdownPluginsOptions['hint']

  /**
   * The tab plugin options of the classic theme, use `markdownPlugins.tab`
   * instead
   *
   * Classic 主题的标签页插件配置项，请改用 `markdownPlugins.tab`
   *
   * @deprecated Use `markdownPlugins.tab` instead. / 请改用
   *   `markdownPlugins.tab`。
   */
  tab?: MarkdownPluginsOptions['tab']

  /**
   * The Prism.js syntax highlighter of the classic theme, use
   * `markdownPlugins.shiki` instead
   *
   * Classic 主题的 Prism.js 语法高亮插件，请改用 `markdownPlugins.shiki`
   *
   * @deprecated Use `markdownPlugins.shiki` instead. / 请改用
   *   `markdownPlugins.shiki`。
   */
  prismjs?: boolean

  /**
   * The Shiki syntax highlighter options of the classic theme, use
   * `markdownPlugins.shiki` instead
   *
   * Classic 主题的 Shiki 语法高亮插件配置项，请改用 `markdownPlugins.shiki`
   *
   * @deprecated Use `markdownPlugins.shiki` instead. / 请改用
   *   `markdownPlugins.shiki`。
   */
  shiki?: MarkdownPluginsOptions['shiki']
}

/**
 * The plugin options accepted by the theme
 *
 * It is the theme plugin options with the deprecated classic plugin options
 * accepted in place of their `?: never` declarations.
 *
 * 主题接受的插件配置项
 *
 * 即主题插件配置项，但已废弃的 classic 插件配置项不再是 `?: never`，而是被接受。
 */
export type ThemePluginsOptionsInput = Omit<
  ThemePluginsOptions,
  keyof ClassicThemePluginsOptions
> &
  ClassicThemePluginsOptions
