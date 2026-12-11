/**
 * Author of a feed item or channel
 *
 * Feed 项目或频道的作者
 */
export interface FeedAuthor {
  /**
   * Author name
   *
   * 作者名字
   */
  name?: string

  /**
   * Author Email
   *
   * 作者邮件
   */
  email?: string

  /**
   * Author site
   *
   * Json format only
   *
   * 作者网站
   *
   * 仅 JSON 格式输出
   */
  url?: string

  /**
   * Author avatar
   *
   * Json format only
   *
   * 作者头像
   *
   * 仅 JSON 格式输出
   */
  avatar?: string
}

/**
 * Contributor of a feed item
 *
 * Feed 项目的贡献者
 */
export type FeedContributor = FeedAuthor

/**
 * Category of a feed item
 *
 * Feed 项目的分类
 */
export interface FeedCategory {
  /**
   * Category name
   *
   * 分类名称
   */
  name: string

  /**
   * A string that identifies a categorization taxonomy
   *
   * Rss format only
   *
   * 标识分类法的字符串
   *
   * 仅 RSS 格式输出
   */
  domain?: string

  /**
   * The categorization scheme via a URI
   *
   * Atom format only
   *
   * URI 标识的分类 scheme
   *
   * 仅 Atom 格式输出
   */
  scheme?: string
}

/**
 * Enclosure (media attachment) of a feed item
 *
 * Feed 项目的附件
 */
export interface FeedEnclosure {
  /**
   * Enclosure link
   *
   * Enclosure 地址
   */
  url: string

  /**
   * What its type is
   *
   * Should be standard MIME type
   *
   * 类型
   *
   * 应为一个标准的 MIME 类型
   */
  type: string

  /**
   * Size in bytes
   *
   * RSS 2.0 requires this attribute, but the byte size of an image cannot be
   * known at build time, so it is omitted when unknown.
   *
   * 按照字节数计算的大小
   *
   * RSS 2.0 要求此属性，但构建时无法得知图片的字节数，因此未知时会省略。
   */
  length?: number
}

/**
 * Channel of a feed, describing the whole site or one locale
 *
 * Feed 的频道信息，描述整个站点或某个语言环境
 */
export interface FeedChannelOptions {
  /**
   * Channel title
   *
   * 频道的标题
   */
  title: string

  /**
   * The URL to the HTML site corresponding to the channel.
   *
   * 频道地址
   */
  link: string

  /**
   * Phrase or sentence describing the channel.
   *
   * 频道描述信息
   */
  description: string

  /**
   * The language the channel is written in.
   *
   * 频道使用的语言
   */
  language: string

  /**
   * Copyright notice for content in the channel.
   *
   * 频道版权信息
   */
  copyright: string

  /**
   * The publication date for the content in the channel.
   *
   * 频道内容的发布时间
   */
  pubDate?: Date

  /**
   * The last time the content of the channel changed.
   *
   * 频道内容的上次更新时间
   */
  lastUpdated?: Date

  /**
   * Time to live.
   *
   * It’s a number of minutes that indicates how long a channel can be cached
   * before refreshing from the source.
   *
   * 缓存时间。
   *
   * 表示频道在从源刷新之前可以被缓存多少分钟。
   */
  ttl?: number

  /**
   * Specifies a GIF, JPEG or PNG image that can be displayed with the channel.
   *
   * 指定一个可与频道一同展示的 GIF、JPEG 或 PNG 图片。
   */
  image?: string

  /**
   * Icon of the channel
   *
   * Probably your favicon
   *
   * 频道图标
   *
   * 通常为你的 favicon
   */
  icon?: string

  /**
   * Global author of the channel
   *
   * 频道的全局作者
   */
  author?: FeedAuthor | FeedAuthor[]

  /**
   * Link for websub
   *
   * 用于 websub 的链接
   *
   * @see https://w3c.github.io/websub/#subscription-migration
   */
  hub?: string
}
