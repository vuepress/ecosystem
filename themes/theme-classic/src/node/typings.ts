import type { BackToTopPluginOptions } from '@vuepress/plugin-back-to-top'
import type { CopyCodePluginOptions } from '@vuepress/plugin-copy-code'
import type { GitPluginOptions } from '@vuepress/plugin-git'
import type { LinksCheckPluginOptions } from '@vuepress/plugin-links-check'
import type { MarkdownHintPluginOptions } from '@vuepress/plugin-markdown-hint'
import type { MarkdownTabPluginOptions } from '@vuepress/plugin-markdown-tab'
import type { PrismjsPluginOptions } from '@vuepress/plugin-prismjs'
import type { SeoPluginOptions } from '@vuepress/plugin-seo'
import type { SitemapPluginOptions } from '@vuepress/plugin-sitemap'

/**
 * Options of the plugins wired by the classic theme
 *
 * 经典主题接入的插件配置项
 */
export interface ClassicThemePluginsOptions {
  /**
   * Enable `@vuepress/plugin-active-header-links` or not
   *
   * 是否启用 `@vuepress/plugin-active-header-links`
   *
   * @default true
   */
  activeHeaderLinks?: boolean

  /**
   * Enable `@vuepress/plugin-back-to-top` or not
   *
   * 是否启用 `@vuepress/plugin-back-to-top`
   *
   * @default true
   */
  backToTop?: BackToTopPluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-copy-code` or not
   *
   * 是否启用 `@vuepress/plugin-copy-code`
   *
   * @default true
   */
  copyCode?: CopyCodePluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-git` or not
   *
   * 是否启用 `@vuepress/plugin-git`
   *
   * @default true
   */
  git?: GitPluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-markdown-hint` or not
   *
   * 是否启用 `@vuepress/plugin-markdown-hint`
   *
   * @default true
   */
  hint?: MarkdownHintPluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-links-check` or not
   *
   * 是否启用 `@vuepress/plugin-links-check`
   *
   * @default true
   */
  linksCheck?: LinksCheckPluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-medium-zoom` or not
   *
   * 是否启用 `@vuepress/plugin-medium-zoom`
   *
   * @default true
   */
  mediumZoom?: boolean

  /**
   * Enable `@vuepress/plugin-nprogress` or not
   *
   * 是否启用 `@vuepress/plugin-nprogress`
   *
   * @default true
   */
  nprogress?: boolean

  /**
   * Enable `@vuepress/plugin-prismjs` or not
   *
   * 是否启用 `@vuepress/plugin-prismjs`
   *
   * @default true
   */
  prismjs?: PrismjsPluginOptions | boolean

  /**
   * Enable `@vuepress/plugin-seo` or not
   *
   * 是否启用 `@vuepress/plugin-seo`
   *
   * Only takes effect when `hostname` is set.
   *
   * 仅在设置 `hostname` 时生效。
   *
   * @default true
   */
  seo?: Partial<SeoPluginOptions> | boolean

  /**
   * Enable `@vuepress/plugin-sitemap` or not
   *
   * 是否启用 `@vuepress/plugin-sitemap`
   *
   * Only takes effect when `hostname` is set.
   *
   * 仅在设置 `hostname` 时生效。
   *
   * @default true
   */
  sitemap?: Partial<SitemapPluginOptions> | boolean

  /**
   * Enable `@vuepress/plugin-markdown-tab` or not
   *
   * 是否启用 `@vuepress/plugin-markdown-tab`
   *
   * @default true
   */
  tab?: MarkdownTabPluginOptions | boolean
}
