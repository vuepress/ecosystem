import type { PageFrontmatter } from 'vuepress/core'

import type {
  SitemapChangeFrequency,
  SitemapImageOption,
  SitemapNewsOption,
  SitemapVideoOption,
} from './sitemap.js'

/**
 * Sitemap frontmatter of a page
 *
 * 页面的 Sitemap frontmatter
 */
export interface SitemapFrontmatterOption {
  /**
   * Update frequency
   *
   * 更新频率
   */
  changefreq?: SitemapChangeFrequency

  /**
   * Priority of this page, supports 0.0 - 1.0
   *
   * 页面优先级，0.0 - 1.0
   */
  priority?: number

  /**
   * Image config
   *
   * 图片配置
   */
  img?: SitemapImageOption[]

  /**
   * Video config
   *
   * 视频配置
   */
  video?: SitemapVideoOption[]

  /**
   * News config
   *
   * 新闻配置
   */
  news?: SitemapNewsOption[]
}

/**
 * Frontmatter of `@vuepress/plugin-sitemap`
 *
 * `@vuepress/plugin-sitemap` 的页面 frontmatter
 */
export interface SitemapPluginFrontmatter extends PageFrontmatter {
  /**
   * Sitemap options of the page, `false` excludes the page from the sitemap
   *
   * 页面的 Sitemap 配置，`false` 表示将该页面排除在 Sitemap 之外
   */
  sitemap?: SitemapFrontmatterOption | false
}
