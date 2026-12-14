import type { App, HeadConfig } from 'vuepress/core'

import type {
  ArticleSchema,
  BlogPostingSchema,
  ExtendPage,
  SeoAuthor,
  SeoContent,
  WebPageSchema,
} from '../typings/index.js'

/**
 * Options of `@vuepress/plugin-seo`
 *
 * `@vuepress/plugin-seo` 插件配置项
 */
export interface SeoPluginOptions {
  /**
   * Deploy hostname
   *
   * 部署域名
   */
  hostname: string

  /**
   * Default author
   *
   * 默认作者
   */
  author?: SeoAuthor

  /**
   * Content restrictions
   *
   * The age rating of the content, the format is `[int]+`, such as `"13+"`
   *
   * 内容分级情况
   *
   * 内容的年龄分级，格式为 `[int]+`，如 `"13+"`
   */
  restrictions?: string

  /**
   * Whether generate description automatically
   *
   * 是否自动生成描述
   *
   * @default true
   */
  autoDescription?: boolean

  /**
   * Fallback image link when no image is found
   *
   * Should be full or absolute links, probably your site favicon
   *
   * 当找不到图片时的回退图片链接
   *
   * 应为完整或绝对链接，你可以设置为站点图标
   */
  fallBackImage?: string

  /**
   * Twitter username
   *
   * Twitter 用户名
   */
  twitterID?: string

  /**
   * Whether the page is an article
   *
   * 页面是否是文章
   */
  isArticle?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    /**
     * Page object
     *
     * 页面对象
     */
    page: ExtendPage<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
  ) => boolean

  /**
   * Custom OGP Generator
   *
   * 自定义 OGP 生成器
   */
  ogp?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    /**
     * OGP Object inferred by plugin
     *
     * 由插件推断出的 OGP 对象
     */
    ogp: SeoContent,
    /**
     * Page Object
     *
     * 页面对象
     */
    page: ExtendPage<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
    /**
     * VuePress app
     *
     * VuePress 应用实例
     */
    app: App,
  ) => SeoContent

  /**
   * Custom JSON-LD Generator
   *
   * 自定义 JSON-LD 生成器
   */
  jsonLd?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    /**
     * JSON-LD Object inferred by plugin
     *
     * 由插件推断出的 JSON-LD 对象
     */
    jsonLD: ArticleSchema | BlogPostingSchema | WebPageSchema,
    /**
     * Page Object
     *
     * 页面对象
     */
    page: ExtendPage<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
    /**
     * VuePress app
     *
     * VuePress 应用实例
     */
    app: App,
  ) => ArticleSchema | BlogPostingSchema | WebPageSchema

  /**
   * Custom head tags
   *
   * 自定义 Head 标签
   */
  customHead?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    /**
     * Head tag config
     *
     * Head 标签配置
     */
    head: HeadConfig[],
    /**
     * Page Object
     *
     * 页面对象
     */
    page: ExtendPage<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
    /**
     * VuePress app
     *
     * VuePress 应用实例
     */
    app: App,
  ) => void

  /**
   * Add canonical URL
   *
   * 添加首选地址
   */
  canonical?:
    | string
    | (<
        ExtraPageData extends Record<string, unknown> = Record<string, never>,
        ExtraPageFrontmatter extends Record<string, unknown> = Record<
          string,
          unknown
        >,
        ExtraPageFields extends Record<string, unknown> = Record<string, never>,
      >(
        /**
         * Page object
         *
         * 页面对象
         */
        page: ExtendPage<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
      ) => string | null)
}
