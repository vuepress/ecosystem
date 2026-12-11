import type { PageFrontmatter } from 'vuepress/core'

import type { FeedAuthor, FeedCategory, FeedContributor } from './feed.js'

/**
 * Author name in the page frontmatter
 *
 * 页面 frontmatter 中的作者姓名
 */
export type AuthorName = string

/**
 * Author information in the page frontmatter
 *
 * 页面 frontmatter 中的作者信息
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
 * Author(s) in the page frontmatter
 *
 * 页面 frontmatter 中的作者
 */
export type FrontmatterAuthor =
  | AuthorInfo
  | AuthorInfo[]
  | AuthorName
  | AuthorName[]

/**
 * Feed options in the page frontmatter
 *
 * 页面 frontmatter 中的 Feed 选项
 */
export interface FeedFrontmatterOption {
  /**
   * Feed title of the page
   *
   * 页面的 Feed 标题
   */
  title?: string

  /**
   * Feed description of the page
   *
   * Should be plain text
   *
   * 页面的 Feed 描述
   *
   * 应为纯文本
   */
  description?: string

  /**
   * Feed summary of the page
   *
   * Should be HTML content
   *
   * 页面的 Feed 摘要
   *
   * 应为 HTML 内容
   */
  summary?: string

  /**
   * Feed content of the page
   *
   * 页面的 Feed 内容
   */
  content?: string

  /**
   * Feed author of the page
   *
   * 页面的 Feed 作者
   */
  author?: FeedAuthor | FeedAuthor[]

  /**
   * Feed contributor of the page
   *
   * 页面的 Feed 贡献者
   */
  contributor?: FeedContributor | FeedContributor[]

  /**
   * Feed category of the page
   *
   * 页面的 Feed 分类
   */
  category?: FeedCategory | FeedCategory[]

  /**
   * Feed GUID, which should be unique globally
   *
   * Feed 的 GUID，应在全局唯一
   */
  guid?: string
}

/**
 * Feed frontmatter of a page, with the feed specific fields
 *
 * 页面的 Feed frontmatter，包含 Feed 专用字段
 */
export interface FeedPluginFrontmatter extends PageFrontmatter {
  /**
   * Feed plugin options
   *
   * Feed 插件选项
   */
  feed?: FeedFrontmatterOption | false

  /**
   * Page Author(s)
   *
   * 页面作者
   */
  author?: FrontmatterAuthor

  /**
   * Page Category(ies)
   *
   * 页面分类
   */
  category?: string[] | string
  /**
   * Page Category(ies)
   *
   * 页面分类
   */
  categories?: string[]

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

  /**
   * Copyright text
   *
   * 版权文字
   */
  copyright?: string
}
