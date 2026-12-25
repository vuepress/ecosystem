/**
 * Change frequency of a sitemap entry
 *
 * Sitemap 条目的更新频率
 */
export type SitemapChangeFrequency =
  | 'always'
  | 'daily'
  | 'hourly'
  | 'monthly'
  | 'never'
  | 'weekly'
  | 'yearly'

/**
 * Non-standard sitemap options used by Google
 *
 * Google 使用的非标准 Sitemap 配置
 */
export interface SitemapImageOption {
  /**
   * The URL of the image
   *
   * 图片的 URL
   */
  url: string

  /**
   * The caption of the image
   *
   * 图片的说明文字
   */
  caption?: string

  /**
   * The title of the image
   *
   * 图片的标题
   */
  title?: string

  /**
   * The geographic location of the image
   *
   * 图片的地理位置
   */
  geoLocation?: string

  /**
   * A URL to the license of the image
   *
   * 图片许可证的 URL
   */
  license?: string
}

/**
 * Non-standard sitemap options used by Google
 *
 * Google 使用的非标准 Sitemap 配置
 */
export interface SitemapVideoOption {
  /**
   * A URL pointing to the video thumbnail image file
   *
   * 视频缩略图文件的 URL
   */
  'thumbnail_loc': string

  /**
   * The title of the video
   *
   * 视频标题
   */
  'title': string

  /**
   * A description of the video. Maximum 2048 characters.
   *
   * 视频描述，最多 2048 个字符。
   */
  'description': string

  /**
   * A URL pointing to the actual video media file. Should be one of the
   * supported formats. HTML is not a supported format. Flash is allowed, but
   * not supported on most mobile platforms anymore, so it may be indexed less
   * well. Must not be the same as the `<loc>` URL.
   *
   * 指向实际视频媒体文件的 URL。应为受支持的格式之一，HTML 不是受支持的格式。Flash
   * 虽被允许，但已不再被大多数移动平台支持，因此索引效果可能较差。该 URL 不能与 `<loc>` URL 相同。
   */
  'content_loc'?: string

  /**
   * A URL pointing to a player for a specific video. Usually this is the
   * information in the `src` element of an `<embed>` tag. Must not be the same
   * as the `<loc>` URL.
   *
   * 指向特定视频播放器的 URL。通常为 `<embed>` 标签 `src` 元素中的信息。该 URL 不能与 `<loc>` URL 相同。
   */
  'player_loc'?: string

  /**
   * A string the search engine can append as a query param to enable automatic
   * playback
   *
   * 搜索引擎可以作为查询参数附加以实现自动播放的字符串
   */
  'player_loc:autoplay'?: string

  /**
   * Duration of the video in seconds
   *
   * 视频时长，单位为秒
   */
  'duration'?: number

  /**
   * The date after which the video will no longer be available
   *
   * 视频不再可用之后的日期
   */
  'expiration_date'?: string

  /**
   * The number of times the video has been viewed
   *
   * 视频的观看次数
   */
  'view_count': number

  /**
   * The date the video was first published, in W3C format
   *
   * 视频首次发布的日期，使用 W3C 格式
   */
  'publication_date'?: string

  /**
   * A short description of the broad category that the video belongs to. This
   * is a string no longer than 256 characters.
   *
   * 视频所属大类别的简短描述，不超过 256 个字符。
   */
  'category'?: string

  /**
   * Whether to show or hide your video in search results from specific
   * countries
   *
   * 是否在特定国家或地区的搜索结果中显示你的视频
   */
  'restriction'?: string

  /**
   * Relationship of the restriction, `Allow` or `Deny`
   *
   * 限制的关系，`Allow` 或 `Deny`
   */
  'restriction:relationship'?: string

  /**
   * The price to download or view the video. Omit this tag for free videos.
   *
   * 下载或观看视频的价格。免费视频请省略该标签。
   */
  'price'?: string

  /**
   * Specifies the resolution of the purchased version. Supported values are
   * `hd` and `sd`.
   *
   * 指定购买版本的清晰度，支持的值为 `hd` 和 `sd`。
   */
  'price:resolution'?: string

  /**
   * Specifies the currency in ISO 4217 format
   *
   * 以 ISO 4217 格式指定货币
   */
  'price:currency'?: string

  /**
   * Specifies the purchase option. Supported values are `rent` and `own`.
   *
   * 指定购买方式，支持的值为 `rent` 和 `own`。
   */
  'price:type'?: string

  /**
   * The video uploader's name. Only one `video:uploader` is allowed per video.
   * Maximum 255 characters.
   *
   * 视频上传者的名称。每个视频只允许一个 `video:uploader`，最多 255 个字符。
   */
  'uploader'?: string

  /**
   * Whether to show or hide your video in search results on specified platform
   * types. This is a list of space-delimited platform types.
   *
   * 是否在指定平台类型的搜索结果中显示你的视频，这是一个以空格分隔的平台类型列表。
   *
   * @see https://support.google.com/webmasters/answer/80471?hl=en&ref_topic=4581190
   */
  'platform'?: string

  /**
   * Relationship of the platform restriction, `Allow` or `Deny`
   *
   * 平台限制的关系，`Allow` 或 `Deny`
   */
  'platform:relationship'?: 'Allow' | 'Deny'

  /**
   * The ID of the video
   *
   * 视频的 ID
   */
  'id'?: string

  /**
   * An arbitrary string tag describing the video. Tags are generally very short
   * descriptions of key concepts associated with a video or piece of content.
   *
   * 描述视频的任意字符串标签。标签通常是与视频或内容相关的关键概念的简短描述。
   */
  'tag'?: string[]

  /**
   * The rating of the video. Must be float numbers.
   *
   * 视频的评分，必须为浮点数。
   */
  'rating'?: number

  /**
   * Whether the video is family friendly
   *
   * 视频是否适合家庭观看
   */
  'family_friendly'?: 'NO' | 'YES'

  /**
   * Indicates whether a subscription (either paid or free) is required to view
   * the video
   *
   * 表示观看该视频是否需要订阅（付费或免费）
   */
  'requires_subscription'?: 'NO' | 'YES'

  /**
   * Indicates whether the video is a live stream
   *
   * 表示该视频是否为直播
   */
  'live'?: 'NO' | 'YES'
}

/**
 * Non-standard sitemap options used by Google
 *
 * Google 使用的非标准 Sitemap 配置
 */
export interface SitemapLinkOption {
  /**
   * Language of the link
   *
   * 链接的语言
   */
  lang: string

  /**
   * URL of the link
   *
   * 链接的 URL
   */
  url: string
}

/**
 * Non-standard sitemap options used by Google
 *
 * Google 使用的非标准 Sitemap 配置
 */
export interface SitemapNewsOption {
  /**
   * Access type of the news content, `Registration` or `Subscription`
   *
   * 新闻内容的访问方式，`Registration` 或 `Subscription`
   */
  access: 'Registration' | 'Subscription'

  /**
   * Information of the news publication
   *
   * 新闻出版物的信息
   */
  publication: {
    /**
     * Name of the news publication
     *
     * It must exactly match the name as it appears on your articles on
     * news.google.com, except for anything in parentheses.
     *
     * 新闻出版物的名称
     *
     * 必须与你的文章在 news.google.com 上显示的名称完全一致，括号内的内容除外。
     */
    name: string

    /**
     * Language of your publication. Use an ISO 639 language code (2 or 3
     * letters).
     *
     * 出版物的语言，使用 ISO 639 语言代码（2 或 3 个字母）。
     */
    language: string

    /**
     * Genres of the publication, a comma-separated list of genres
     *
     * 出版物的类型，以逗号分隔的类型列表
     */
    genres?: string

    /**
     * Article publication date in W3C format, using either the "complete date"
     * (YYYY-MM-DD) format or the "complete date plus hours, minutes, and
     * seconds"
     *
     * 文章发布日期，使用 W3C 格式，可以是“完整日期”（YYYY-MM-DD）或“完整日期加小时、分钟和秒”格式。
     */
    publication_date: string

    /**
     * The title of the news article
     *
     * 新闻文章的标题
     */
    title: string

    /**
     * Keywords of the news article, a comma-separated list
     *
     * 新闻文章的关键词，以逗号分隔的列表
     */
    keywords?: string

    /**
     * Stock tickers of the publication, a comma-separated list
     *
     * 出版物的股票代码，以逗号分隔的列表
     */
    stock_tickers?: string
  }
}
