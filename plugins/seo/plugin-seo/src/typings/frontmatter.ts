import type { PageFrontmatter } from 'vuepress/core'

/**
 * The author name
 *
 * 作者姓名
 */
export type AuthorName = string

/**
 * Author information
 *
 * 作者信息
 */
export interface AuthorInfo {
  /**
   * Author name
   *
   * 作者姓名
   */
  name: string

  /**
   * Author website
   *
   * 作者网站
   */
  url?: string

  /**
   * Author email
   *
   * 作者 Email
   */
  email?: string
}

/**
 * Author of the page
 *
 * 页面作者
 */
export type SeoAuthor = AuthorInfo | AuthorInfo[] | AuthorName | AuthorName[]

/**
 * Frontmatter of `@vuepress/plugin-seo`
 *
 * `@vuepress/plugin-seo` 的页面 frontmatter
 */
export interface SEOPluginFrontmatter extends PageFrontmatter {
  /**
   * Whether to inject SEO information for the current page
   *
   * 是否为当前页面注入 SEO 信息
   *
   * @default true
   */
  seo?: boolean

  /**
   * Author of the page
   *
   * 页面作者
   */
  author?: SeoAuthor

  /**
   * Page Cover
   *
   * 页面封面
   */
  cover?: string

  /**
   * Page Banner
   *
   * 页面 Banner 图
   */
  banner?: string
}
