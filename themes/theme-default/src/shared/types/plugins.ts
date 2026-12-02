import type { BackToTopPluginOptions } from '@vuepress/plugin-back-to-top'
import type { CopyCodePluginOptions } from '@vuepress/plugin-copy-code'
import type { GitPluginOptions } from '@vuepress/plugin-git'
import type { IconPluginOptions } from '@vuepress/plugin-icon'
import type { LinksCheckPluginOptions } from '@vuepress/plugin-links-check'
import type { MarkdownExtPluginOptions } from '@vuepress/plugin-markdown-ext'
import type { MarkdownHintPluginOptions } from '@vuepress/plugin-markdown-hint'
import type { MarkdownRawPluginOptions } from '@vuepress/plugin-markdown-raw'
import type { MarkdownTabPluginOptions } from '@vuepress/plugin-markdown-tab'
import type { MediumZoomPluginOptions } from '@vuepress/plugin-medium-zoom'
import type { SeoPluginOptions } from '@vuepress/plugin-seo'
import type { ShikiPluginOptions } from '@vuepress/plugin-shiki'
import type { SitemapPluginOptions } from '@vuepress/plugin-sitemap'

/**
 * Options of `@vuepress/plugin-icon` wired by the theme
 *
 * The theme renders icons through the component registered by the plugin and
 * reserves the `VPIcon` name, so the `component` option is not available.
 *
 * 主题接入的 `@vuepress/plugin-icon` 配置项
 *
 * 主题通过插件注册的组件渲染图标，并保留 `VPIcon` 名称，因此不提供 `component` 选项。
 */
export type IconThemePluginOptions = Omit<IconPluginOptions, 'component'> & {
  /**
   * The component name registered by the plugin
   *
   * The theme keeps it as `VPIcon`, so this option cannot be set.
   *
   * 插件注册的组件名
   *
   * 主题固定使用 `VPIcon`，因此该选项不可设置。
   *
   * @deprecated The component name is managed by the theme. / 组件名由主题管理。
   */
  component?: never
}

/**
 * Options of the Markdown plugins wired by the theme
 *
 * Every plugin is enabled by default, set it to `false` to disable the plugin.
 *
 * 主题接入的 Markdown 插件配置项
 *
 * 每个插件默认启用，设为 `false` 可禁用对应插件。
 */
export interface MarkdownPluginsOptions {
  /**
   * Options of `@vuepress/plugin-markdown-ext` /
   * `@vuepress/plugin-markdown-ext` 的配置项
   *
   * @default true
   */
  ext?: MarkdownExtPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-markdown-hint` /
   * `@vuepress/plugin-markdown-hint` 的配置项
   *
   * @default true
   */
  hint?: MarkdownHintPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-links-check` / `@vuepress/plugin-links-check`
   * 的配置项
   *
   * @default true
   */
  linksCheck?: LinksCheckPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-markdown-raw` /
   * `@vuepress/plugin-markdown-raw` 的配置项
   *
   * The theme isolates the page styles from the `raw` container by default, set
   * `isolateStyles: false` to keep the container without the style isolation.
   *
   * 主题默认将页面样式与 `raw` 容器隔离，设置为 `isolateStyles: false` 可只保留容器而不隔离样式。
   *
   * @default true
   */
  raw?: MarkdownRawPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-shiki` / `@vuepress/plugin-shiki` 的配置项
   *
   * @default true
   */
  shiki?: ShikiPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-markdown-tab` /
   * `@vuepress/plugin-markdown-tab` 的配置项
   *
   * @default true
   */
  tab?: MarkdownTabPluginOptions | boolean
}

/**
 * Options of the plugins wired by the theme
 *
 * Every plugin is enabled by default. Set it to `false` to disable the plugin.
 * Plugins that accept options also accept an object, which is merged over the
 * options the theme passes to the plugin; plugins whose options are booleans
 * only (`activeHeaderLinks`, `nprogress`) accept a boolean.
 *
 * 主题接入的插件配置项
 *
 * 每个插件默认启用，设为 `false` 可禁用对应插件。
 * 带配置项的插件也可以传对象，对象会覆盖主题传给插件的配置；`activeHeaderLinks`、`nprogress` 只有布尔开关。
 */
export interface ThemePluginsOptions {
  /**
   * Whether to enable `@vuepress/plugin-active-header-links` / 是否启用
   * `@vuepress/plugin-active-header-links`
   */
  activeHeaderLinks?: boolean

  /**
   * Options of `@vuepress/plugin-back-to-top` / `@vuepress/plugin-back-to-top`
   * 的配置项
   */
  backToTop?: BackToTopPluginOptions | boolean

  /** Options of `@vuepress/plugin-copy-code` / `@vuepress/plugin-copy-code` 的配置项 */
  copyCode?: CopyCodePluginOptions | boolean

  /** Options of `@vuepress/plugin-git` / `@vuepress/plugin-git` 的配置项 */
  git?: GitPluginOptions | boolean

  /**
   * Options of `@vuepress/plugin-icon` / `@vuepress/plugin-icon` 的配置项
   *
   * The theme renders icons through the component registered by the plugin and
   * reserves the `VPIcon` name, so the `component` option is not available.
   *
   * 主题通过插件注册的组件渲染图标，并保留 `VPIcon` 名称，因此不提供 `component` 选项。
   */
  icon?: IconThemePluginOptions | boolean

  /**
   * The Links Check plugin options, use `markdownPlugins.linksCheck` instead
   *
   * 死链检测插件的配置项，请改用 `markdownPlugins.linksCheck`
   *
   * @deprecated Use `markdownPlugins.linksCheck` instead. / 请改用
   *   `markdownPlugins.linksCheck`。
   */
  linksCheck?: never

  /**
   * Options of `@vuepress/plugin-medium-zoom` / `@vuepress/plugin-medium-zoom`
   * 的配置项
   */
  mediumZoom?: MediumZoomPluginOptions | boolean

  /**
   * Whether to enable `@vuepress/plugin-nprogress` / 是否启用
   * `@vuepress/plugin-nprogress`
   */
  nprogress?: boolean

  /**
   * Options of `@vuepress/plugin-seo` / `@vuepress/plugin-seo` 的配置项
   *
   * It requires the `hostname` option.
   *
   * 需要先配置 `hostname`。
   */
  seo?: Partial<SeoPluginOptions> | boolean

  /**
   * Options of `@vuepress/plugin-sitemap` / `@vuepress/plugin-sitemap` 的配置项
   *
   * It requires the `hostname` option.
   *
   * 需要先配置 `hostname`。
   */
  sitemap?: Partial<SitemapPluginOptions> | boolean

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins` instead. / 请改用 `markdownPlugins`。
   */
  markdownExt?: never

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins.hint` instead. / 请改用
   *   `markdownPlugins.hint`。
   */
  markdownHint?: never

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins.raw` instead. / 请改用 `markdownPlugins.raw`。
   */
  markdownRaw?: never

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins.tab` instead. / 请改用 `markdownPlugins.tab`。
   */
  markdownTab?: never

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins` instead. / 请改用 `markdownPlugins`。
   */
  hint?: never

  /**
   * The Markdown plugin options of the classic theme, use `markdownPlugins`
   * instead
   *
   * Classic 主题的 Markdown 插件配置项，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins` instead. / 请改用 `markdownPlugins`。
   */
  tab?: never

  /**
   * The syntax highlighter of the classic theme, the theme always uses
   * `@vuepress/plugin-shiki`
   *
   * Classic 主题的语法高亮插件，主题始终使用 `@vuepress/plugin-shiki`
   *
   * @deprecated Use `markdownPlugins.shiki` instead. / 请改用
   *   `markdownPlugins.shiki`。
   */
  prismjs?: never

  /**
   * The syntax highlighter of the classic theme, use `markdownPlugins` instead
   *
   * Classic 主题的语法高亮插件，请改用 `markdownPlugins`
   *
   * @deprecated Use `markdownPlugins.shiki` instead. / 请改用
   *   `markdownPlugins.shiki`。
   */
  shiki?: never
}
