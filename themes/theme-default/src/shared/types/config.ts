/* oxlint-disable typescript/no-explicit-any -- Theme types are ported from VitePress */
import type { SidebarSorter } from '@vuepress/theme-helper'
import type { Ref } from 'vue'

import type { AppearanceOptions } from './appearance.js'
import type { DocFooter, EditLink } from './editLink.js'
import type { NavItem } from './nav.js'
import type { Outline, OutlineItem } from './page.js'
import type { LastUpdatedOptions, NotFoundOptions } from './pageOptions.js'
import type { MarkdownPluginsOptions, ThemePluginsOptions } from './plugins.js'
import type { Sidebar, SidebarItem } from './sidebar.js'
import type { Footer, SocialLink } from './social.js'

/**
 * The locale configs of the theme, keyed by route locale path (`'root'` and
 * `'/'` for the default locale)
 *
 * 主题多语言配置，以路由语言路径为键（默认语言为 `'root'` 或 `'/'`）
 */
export type LocaleConfig<T = any> = Record<
  string,
  {
    /** The label of the locale in the locale menu / 语言菜单中该语言的标签 */
    label?: string

    /**
     * Use the locale key instead: the language menu links to the route locale
     * path of the language, which is the key of the locale. If a language lives
     * at another URL, use that path as the key.
     *
     * 请改用语言键：语言菜单会跳转到该语言的路由语言路径，即语言的键。 如果某种语言挂在其他 URL 下，请把该路径用作键。
     *
     * @deprecated Use the locale key instead / 请改用语言键
     */
    link?: never

    /**
     * Use the `locales` option of the site instead: the language of a locale is
     * declared by `locales.<path>.lang` in the VuePress config.
     *
     * 请改用站点配置的 `locales`：语言由站点 `locales.<path>.lang` 声明。
     *
     * @deprecated Use the `locales` option of the site instead / 请改用站点配置的
     *   `locales`。
     */
    lang?: never

    /** The text direction of the locale / 该语言的文本方向 */
    dir?: 'ltr' | 'rtl' | 'auto'
  } & Partial<T>
>

/**
 * Options of the theme. Only the options supported by the theme are included,
 * so VitePress-only options are rejected by the type checker.
 *
 * 主题配置项。只包含主题支持的字段，VitePress 专有的配置项会被类型检查拒绝。
 */
export interface ThemeConfig {
  /** The logo file of the site / 站点 Logo 文件 */
  logo?: ThemeableImage

  /** Overrides the link of the site logo / 覆盖站点 Logo 的链接 */
  logoLink?: string | { link?: string; rel?: string; target?: string }

  /** Custom site title in navbar / 导航栏中的自定义站点标题 */
  siteTitle?: string | false

  /**
   * Custom header levels of outline in the aside component
   *
   * 侧边栏大纲的自定义标题级别
   *
   * @default 2
   */
  outline?: Outline | Outline['level'] | false

  /**
   * The navbar items, or `false` to hide the navbar
   *
   * 导航栏条目，设为 `false` 以隐藏导航栏
   */
  navbar?: NavItem[] | false

  /**
   * The sidebar items, or `'structure'` to generate them from the file
   * structure
   *
   * 侧边栏条目，或设为 `'structure'` 使用文件结构自动生成侧边栏
   *
   * @default false
   */
  sidebar?: Sidebar | false

  /**
   * Sorters of the sidebar generated from the file structure
   *
   * 由文件结构生成的侧边栏的排序器
   *
   * @default ['readme', 'order', 'title', 'filename']
   */
  sidebarSorter?: SidebarSorter

  /**
   * Set to `false` to prevent rendering of aside container / 设为 `false`
   * 以阻止渲染侧边栏区域
   *
   * @default true
   */
  aside?: boolean | 'left'

  /**
   * Info for the edit link
   *
   * Set it to `false` to hide the edit link. The classic theme syntax
   * (`editLink: true`, `editLinkText`, `editLinkPattern`, `docsRepo`,
   * `docsBranch`, `docsDir`) is normalized at build time.
   *
   * 编辑链接信息
   *
   * 设为 `false` 隐藏编辑链接。classic 主题的写法（`editLink: true`、`editLinkText`、
   * `editLinkPattern`、`docsRepo`、`docsBranch`、`docsDir`）会在构建期被归一化。
   */
  editLink?: EditLink | false

  /**
   * Whether to show the last updated time / 是否显示最后更新时间
   *
   * @default true
   */
  lastUpdated?: LastUpdatedOptions | boolean

  /** Set custom prev/next labels / 自定义上一页/下一页标签 */
  docFooter?: DocFooter

  /**
   * Whether to show the contributors of the page / 是否显示页面贡献者
   *
   * @default true
   */
  contributors?: boolean

  /**
   * The text of the contributors / 贡献者的文案
   *
   * @default 'Contributors'
   */
  contributorsText?: string

  /** The social links / 社交链接 */
  socialLinks?: SocialLink[]

  /**
   * The title of the `tip` container / `tip` 容器的标题
   *
   * @default 'TIP'
   */
  tip?: string

  /**
   * The title of the `warning` container / `warning` 容器的标题
   *
   * @default 'WARNING'
   */
  warning?: string

  /**
   * The title of the `danger` container / `danger` 容器的标题
   *
   * @default 'DANGER'
   */
  danger?: string

  /**
   * The title of the `important` container / `important` 容器的标题
   *
   * @default 'IMPORTANT'
   */
  important?: string

  /**
   * The title of the `note` container / `note` 容器的标题
   *
   * @default 'NOTE'
   */
  note?: string

  /**
   * Options of the plugins wired by the theme
   *
   * 主题接入的插件配置项
   *
   * @default {}
   */
  themePlugins?: ThemePluginsOptions

  /**
   * Options of the Markdown plugins wired by the theme
   *
   * 主题接入的 Markdown 插件配置项
   *
   * @default {}
   */
  markdownPlugins?: MarkdownPluginsOptions

  /** The footer configuration / 页脚配置 */
  footer?: Footer

  /** Accessible label of the dark mode switch / 暗色模式切换的无障碍标签 */
  darkModeSwitchLabel?: string

  /** Accessible title of the light mode switch / 浅色模式切换的标题 */
  lightModeSwitchTitle?: string

  /** Accessible title of the dark mode switch / 暗色模式切换的标题 */
  darkModeSwitchTitle?: string

  /** Accessible label of the mobile sidebar menu / 移动端侧边栏菜单的无障碍标签 */
  sidebarMenuLabel?: string

  /** Label of the return to top button / 返回顶部按钮的标签 */
  returnToTopLabel?: string

  /** Accessible label of the language menu button / 语言菜单按钮的无障碍标签 */
  langMenuLabel?: string

  /** Accessible label of the main navigation landmarks / 主导航区域的无障碍标签 */
  navMenuLabel?: string

  /**
   * Accessible label of the sidebar navigation landmark / 侧边栏导航地标的无障碍标签
   *
   * @default 'Sidebar Navigation'
   */
  sidebarNavLabel?: string

  /**
   * Accessible label of the previous/next page navigation / 上一页与下一页导航的无障碍标签
   *
   * @default 'Pager'
   */
  pagerLabel?: string

  /**
   * Set custom `aria-label` for the mobile menu button / 移动端菜单按钮的自定义
   * `aria-label`
   */
  mobileMenuLabel?: string

  /**
   * Set custom `aria-label` for the overflow menu button / 溢出菜单按钮的自定义
   * `aria-label`
   */
  extraMenuLabel?: string

  /** Label of the skip to content link / 跳到正文链接的标签 */
  skipToContentLabel?: string

  /**
   * Show external link icon in Markdown links / 是否在 Markdown 链接中显示外部链接图标
   *
   * @default false
   */
  externalLinkIcon?: boolean

  /**
   * Color custom containers on a graded severity scale / 是否按严重程度为自定义容器着色
   *
   * @default false
   */
  gradedContainers?: boolean

  /**
   * Customize text of 404 page
   *
   * 自定义 404 页面的文本
   */
  notFound?: NotFoundOptions

  /**
   * Color mode of the classic theme, use `appearance` instead
   *
   * Classic 主题的颜色模式，请改用 `appearance`
   *
   * @deprecated Use `appearance` instead. / 请改用 `appearance`。
   */
  colorMode?: never

  /**
   * Whether to show the color mode switch of the classic theme, use
   * `appearance` instead
   *
   * Classic 主题是否显示颜色模式切换，请改用 `appearance`
   *
   * @deprecated Use `appearance` instead. / 请改用 `appearance`。
   */
  colorModeSwitch?: never

  /**
   * Home path of the classic theme, use `logoLink` and `notFound.link` instead
   *
   * Classic 主题的首页路径，请改用 `logoLink` 与 `notFound.link`
   *
   * @deprecated Use `logoLink` and `notFound.link` instead. / 请改用 `logoLink` 与
   *   `notFound.link`。
   */
  home?: never

  /**
   * Navbar label of the classic theme, use `navMenuLabel` instead
   *
   * Classic 主题的导航栏标签，请改用 `navMenuLabel`
   *
   * @deprecated Use `navMenuLabel` instead. / 请改用 `navMenuLabel`。
   */
  navbarLabel?: never

  /**
   * Page navbar label of the classic theme, use `navMenuLabel` instead
   *
   * Classic 主题的页面导航栏标签，请改用 `navMenuLabel`
   *
   * @deprecated Use `navMenuLabel` instead. / 请改用 `navMenuLabel`。
   */
  pageNavbarLabel?: never

  /**
   * Dark logo of the classic theme, use `logo: { light, dark }` instead
   *
   * Classic 主题的暗色 Logo，请改用 `logo: { light, dark }`
   *
   * @deprecated Use `logo: { light, dark }` instead. / 请改用 `logo: { light, dark
   *   }`。
   */
  logoDark?: never

  /**
   * Logo alt of the classic theme, use `logo.alt` instead
   *
   * Classic 主题的 Logo 替代文本，请改用 `logo.alt`
   *
   * @deprecated Use `logo.alt` instead. / 请改用 `logo.alt`。
   */
  logoAlt?: never

  /**
   * Repository link of the classic theme, use `socialLinks` instead
   *
   * Classic 主题的仓库链接，请改用 `socialLinks`
   *
   * @deprecated Use `socialLinks` instead. / 请改用 `socialLinks`。
   */
  repo?: never

  /**
   * Repository label of the classic theme, use `socialLinks[*].ariaLabel`
   * instead
   *
   * Classic 主题的仓库标签，请改用 `socialLinks[*].ariaLabel`
   *
   * @deprecated Use `socialLinks[*].ariaLabel` instead. / 请改用
   *   `socialLinks[*].ariaLabel`。
   */
  repoLabel?: never

  /**
   * Language menu text of the classic theme, use `langMenuLabel` instead
   *
   * Classic 主题的语言菜单文案，请改用 `langMenuLabel`
   *
   * @deprecated Use `langMenuLabel` instead. / 请改用 `langMenuLabel`。
   */
  selectLanguageText?: never

  /**
   * Language menu aria label of the classic theme, use `langMenuLabel` instead
   *
   * Classic 主题的语言菜单无障碍标签，请改用 `langMenuLabel`
   *
   * @deprecated Use `langMenuLabel` instead. / 请改用 `langMenuLabel`。
   */
  selectLanguageAriaLabel?: never

  /**
   * Language menu name of the classic theme, use `locales.<locale>.label`
   * instead
   *
   * Classic 主题的语言菜单名称，请改用 `locales.<locale>.label`
   *
   * @deprecated Use `locales.<locale>.label` instead. / 请改用
   *   `locales.<locale>.label`。
   */
  selectLanguageName?: never

  /**
   * Sidebar depth of the classic theme, use `@vuepress/plugin-toc` instead
   *
   * Classic 主题的侧边栏深度，请改用 `@vuepress/plugin-toc`
   *
   * @deprecated The theme no longer renders the page headers in the sidebar. Use
   *   `@vuepress/plugin-toc` instead. / 主题不再在侧边栏中渲染页面标题，请改用
   *   `@vuepress/plugin-toc`。
   */
  sidebarDepth?: never

  /**
   * Edit link text of the classic theme, use `editLink.text` instead
   *
   * Classic 主题的编辑链接文案，请改用 `editLink.text`
   *
   * @deprecated Use `editLink.text` instead. / 请改用 `editLink.text`。
   */
  editLinkText?: never

  /**
   * Edit link pattern of the classic theme, use `editLink.pattern` instead
   *
   * Classic 主题的编辑链接模式，请改用 `editLink.pattern`
   *
   * @deprecated Use `editLink.pattern` instead. / 请改用 `editLink.pattern`。
   */
  editLinkPattern?: never

  /**
   * Documentation repository of the classic theme, use `getEditLinkPattern`
   * instead
   *
   * Classic 主题的文档仓库，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsRepo?: never

  /**
   * Documentation branch of the classic theme, use `getEditLinkPattern` instead
   *
   * Classic 主题的文档分支，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsBranch?: never

  /**
   * Documentation directory of the classic theme, use `getEditLinkPattern`
   * instead
   *
   * Classic 主题的文档目录，请改用 `getEditLinkPattern`
   *
   * @deprecated Use `getEditLinkPattern` instead. / 请改用 `getEditLinkPattern`。
   */
  docsDir?: never

  /**
   * Last updated text of the classic theme, use `lastUpdated.text` instead
   *
   * Classic 主题的最后更新文案，请改用 `lastUpdated.text`
   *
   * @deprecated Use `lastUpdated.text` instead. / 请改用 `lastUpdated.text`。
   */
  lastUpdatedText?: never

  /**
   * 404 page back home text of the classic theme, use `notFound.linkText`
   * instead
   *
   * Classic 主题 404 页面的返回文案，请改用 `notFound.linkText`
   *
   * @deprecated Use `notFound.linkText` instead. / 请改用 `notFound.linkText`。
   */
  backToHome?: never

  /**
   * External link label of the classic theme, the theme always appends the
   * external link icon
   *
   * Classic 主题的外链标签，主题总是追加外部链接图标
   *
   * @deprecated Use `externalLinkIcon` instead. / 请改用 `externalLinkIcon`。
   */
  openInNewWindow?: never

  /**
   * Color mode switch label of the classic theme, use `darkModeSwitchLabel`
   * instead
   *
   * Classic 主题的颜色模式切换标签，请改用 `darkModeSwitchLabel`
   *
   * @deprecated Use `darkModeSwitchLabel` instead. / 请改用 `darkModeSwitchLabel`。
   */
  toggleColorMode?: never

  /**
   * Sidebar toggle label of the classic theme, use `sidebarMenuLabel` instead
   *
   * Classic 主题的侧边栏切换标签，请改用 `sidebarMenuLabel`
   *
   * @deprecated Use `sidebarMenuLabel` instead. / 请改用 `sidebarMenuLabel`。
   */
  toggleSidebar?: never

  /**
   * Previous page label of the classic theme, use `docFooter.prev` instead
   *
   * Classic 主题的上一页标签，请改用 `docFooter.prev`
   *
   * @deprecated Use `docFooter.prev` instead. / 请改用 `docFooter.prev`。
   */
  prev?: never

  /**
   * Next page label of the classic theme, use `docFooter.next` instead
   *
   * Classic 主题的下一页标签，请改用 `docFooter.next`
   *
   * @deprecated Use `docFooter.next` instead. / 请改用 `docFooter.next`。
   */
  next?: never

  /** Locale configs / 多语言配置 */
  locales?: LocaleConfig<ThemeLocaleConfig>

  /**
   * Appearance option / 外观选项
   *
   * @default true
   */
  appearance?: AppearanceOptions

  /** Text direction of the site / 站点的文本方向 */
  dir?: 'ltr' | 'rtl' | 'auto'
}

/**
 * Site-wide options of the theme
 *
 * They are read from the root theme config only, a value in a locale config is
 * ignored.
 *
 * 主题的站点级配置
 *
 * 它们只从根主题配置中读取，语言配置中的值会被忽略。
 */
export type ThemeGlobalConfig = Pick<
  ThemeConfig,
  'appearance' | 'markdownPlugins' | 'sidebarSorter' | 'themePlugins'
>

/**
 * The theme config of a locale
 *
 * The site-wide options ({@link ThemeGlobalConfig}) are not part of a locale
 * config, they are ignored there.
 *
 * 语言的主题配置
 *
 * 站点级配置（{@link ThemeGlobalConfig}）不属于语言配置，语言配置中的这些值会被忽略。
 */
export type ThemeLocaleConfig = Omit<
  ThemeConfig,
  keyof ThemeGlobalConfig | 'locales'
>

/**
 * Layout state of the current page
 *
 * 当前页面的布局状态
 */
export interface ThemeLayout {
  /** Whether the current page is the home page / 当前页面是否为主页 */
  isHome: Ref<boolean>

  /** The sidebar items of the current page / 当前页面的侧边栏条目 */
  sidebar: Readonly<Ref<SidebarItem[]>>

  /** The sidebar groups of the current page / 当前页面的侧边栏分组 */
  sidebarGroups: Ref<SidebarItem[]>

  /** Whether the current page has a sidebar / 当前页面是否有侧边栏 */
  hasSidebar: Ref<boolean>

  /** Whether the sidebar is enabled / 侧边栏是否启用 */
  isSidebarEnabled: Ref<boolean>

  /** Whether the current page has an aside / 当前页面是否有侧边栏区域 */
  hasAside: Ref<boolean>

  /** Whether the aside is on the left / 侧边栏区域是否在左侧 */
  leftAside: Ref<boolean>

  /** The outline headers of the current page / 当前页面的大纲标题 */
  headers: Readonly<Ref<OutlineItem[]>>

  /** Whether the current page has a local nav / 当前页面是否有本地导航 */
  hasLocalNav: Ref<boolean>
}
// image ---------------------------------------------------------------------

/** An image that can be themed / 可随主题变化的图片 */
export type ThemeableImage =
  | string
  | { src: string; alt?: string; [prop: string]: any }
  | { light: string; dark: string; alt?: string; [prop: string]: any }

/** An icon used by a feature / 特性图标 */
export type FeatureIcon =
  | string
  | {
      src: string
      alt?: string
      width?: string
      height?: string
      wrap?: boolean
    }
  | {
      light: string
      dark: string
      alt?: string
      width?: string
      height?: string
      wrap?: boolean
    }
