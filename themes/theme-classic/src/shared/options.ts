import type { ThemeData } from '@vuepress/plugin-theme-data'
import type { LocaleData } from 'vuepress/shared'

import type { NavbarOptions } from './navbar.js'
import type { SidebarOptions } from './sidebar.js'

/**
 * Locale options of the classic theme
 *
 * 经典主题的语言配置项
 */
export type ClassicThemeLocaleOptions = ClassicThemeData

/**
 * Theme data of the classic theme
 *
 * 经典主题的主题数据
 */
export type ClassicThemeData = ThemeData<ClassicThemeLocaleData>

/**
 * Locale data of the classic theme
 *
 * 经典主题的语言数据
 */
export interface ClassicThemeLocaleData extends LocaleData {
  /**
   * Default color mode
   *
   * 默认颜色模式
   *
   * @default 'auto'
   */
  colorMode?: 'auto' | 'dark' | 'light'

  /**
   * Enable color mode switching and display a button in navbar or not
   *
   * 是否启用颜色模式切换并在导航栏中显示按钮
   *
   * @default true
   */
  colorModeSwitch?: boolean

  /**
   * Whether show external link icon
   *
   * 是否显示外部链接图标
   *
   * @default true
   */
  externalLinkIcon?: boolean

  /**
   * Home path of current locale
   *
   * Used as the link of back-to-home and navbar logo
   *
   * 当前语言的首页路径
   *
   * 用作返回首页与导航栏 logo 的链接。
   */
  home?: string

  /**
   * Navbar config
   *
   * Set to `false` to disable navbar in current locale
   *
   * 导航栏配置
   *
   * 设为 `false` 以在当前语言中禁用导航栏。
   */
  navbar?: NavbarOptions

  /**
   * Navbar label used for screen readers using the `aria-label` attribute
   *
   * 供屏幕阅读器使用的导航栏 `aria-label` 标签
   */
  navbarLabel?: string | null

  /**
   * Page navbar label used for screen readers using the `aria-label` attribute
   *
   * 供屏幕阅读器使用的页面导航栏 `aria-label` 标签
   */
  pageNavbarLabel?: string | null

  /**
   * Logo to display in navbar
   *
   * 导航栏中显示的 logo
   */
  logo?: string | null

  /**
   * Logo to display in navbar in dark mode
   *
   * 暗色模式下导航栏中显示的 logo
   */
  logoDark?: string | null

  /**
   * The alt text of navbar logo
   *
   * Defaults to the site title if not specified. If the value is the same as
   * the site title, the site title rendered in the navbar will be hidden from
   * screen readers to avoid duplication.
   *
   * 导航栏 logo 的替代文本
   *
   * 未指定时回退到站点标题。若该值与站点标题相同，导航栏中渲染的站点标题会对屏幕阅读器隐藏，以避免重复。
   */
  logoAlt?: string | null

  /**
   * Used for the repository link of navbar
   *
   * 用于导航栏的仓库链接
   */
  repo?: string | null

  /**
   * Used for the repository text of navbar
   *
   * 用于导航栏的仓库文本
   */
  repoLabel?: string

  /**
   * Text of the language selection dropdown
   *
   * 语言选择下拉框的文本
   */
  selectLanguageText?: string

  /**
   * Aria label of the language selection dropdown
   *
   * 语言选择下拉框的无障碍标签
   */
  selectLanguageAriaLabel?: string

  /**
   * Language name of current locale
   *
   * Displayed inside the language selection dropdown
   *
   * 当前语言的语言名称
   *
   * 显示在语言选择下拉框中。
   */
  selectLanguageName?: string

  /**
   * Sidebar config
   *
   * Set to `false` to disable sidebar in current locale
   *
   * 侧边栏配置
   *
   * 设为 `false` 以在当前语言中禁用侧边栏。
   */
  sidebar?: SidebarOptions | false

  /**
   * Sidebar depth
   *
   * - Set to `0` to disable all levels
   * - Set to `1` to include `<h2>`
   * - Set to `2` to include `<h2>` and `<h3>`
   * - ...
   *
   * The max value depends on which headers you have extracted via
   * `markdown.headers.level`.
   *
   * The default value of `markdown.headers.level` is `[2, 3]`, so the default
   * max value of `sidebarDepth` is `2`
   *
   * 侧边栏深度
   *
   * - 设为 `0` 以禁用所有层级
   * - 设为 `1` 以包含 `<h2>`
   * - 设为 `2` 以包含 `<h2>` 与 `<h3>`
   * - ...
   *
   * 最大值取决于通过 `markdown.headers.level` 提取的标题层级。
   *
   * `markdown.headers.level` 的默认值为 `[2, 3]`，因此 `sidebarDepth` 的默认最大值为 `2`。
   */
  sidebarDepth?: number

  /**
   * Whether to show "Edit this page" or not
   *
   * 是否显示“编辑此页”
   */
  editLink?: boolean

  /**
   * The text to replace the default "Edit this page"
   *
   * 替换默认“编辑此页”的文本
   */
  editLinkText?: string

  /**
   * Pattern of edit link
   *
   * 编辑链接的模式
   *
   * @example
   *   ':repo/edit/:branch/:path'
   */
  editLinkPattern?: string

  /**
   * Use `repo` config by default
   *
   * Set this config if your docs is placed in a different repo
   *
   * 默认使用 `repo` 配置
   *
   * 若文档位于其他仓库，请设置该配置项。
   */
  docsRepo?: string

  /**
   * Set this config if the branch of your docs is not 'main'
   *
   * 若文档所在分支不是 'main'，请设置该配置项
   */
  docsBranch?: string

  /**
   * Set this config if your docs is placed in sub dir of your `docsRepo`
   *
   * 若文档位于 `docsRepo` 的子目录中，请设置该配置项
   */
  docsDir?: string

  /**
   * Whether to show "Last Updated" or not
   *
   * 是否显示“最后更新时间”
   */
  lastUpdated?: boolean

  /**
   * The text to replace the default "Last Updated"
   *
   * 替换默认“最后更新时间”的文本
   */
  lastUpdatedText?: string

  /**
   * Whether to show "Contributors" or not
   *
   * 是否显示“贡献者”
   */
  contributors?: boolean

  /**
   * The text to replace the default "Contributors"
   *
   * 替换默认“贡献者”的文本
   */
  contributorsText?: string

  /**
   * Default title of TIP custom block
   *
   * TIP 自定义块的默认标题
   */
  tip?: string

  /**
   * Default title of WARNING custom block
   *
   * WARNING 自定义块的默认标题
   */
  warning?: string

  /**
   * Default title of DANGER custom block
   *
   * DANGER 自定义块的默认标题
   */
  danger?: string

  /**
   * Default title of IMPORTANT custom block
   *
   * IMPORTANT 自定义块的默认标题
   */
  important?: string

  /**
   * Default title of NOTE custom block
   *
   * NOTE 自定义块的默认标题
   */
  note?: string

  /**
   * Not Found messages for 404 page
   *
   * 404 页面的未找到提示
   */
  notFound?: string[]

  /**
   * Text of back-to-home link in 404 page
   *
   * 404 页面中返回首页链接的文本
   */
  backToHome?: string

  /**
   * A11y text for external link icon
   *
   * 外部链接图标的无障碍文本
   */
  openInNewWindow?: string

  /**
   * A11y text for color mode toggle button
   *
   * 颜色模式切换按钮的无障碍文本
   */
  toggleColorMode?: string

  /**
   * A11y text for sidebar toggle button
   *
   * 侧边栏切换按钮的无障碍文本
   */
  toggleSidebar?: string

  /**
   * Text for prev link
   *
   * 上一页链接的文本
   */
  prev?: string | false

  /**
   * Text for next link
   *
   * 下一页链接的文本
   */
  next?: string | false
}
