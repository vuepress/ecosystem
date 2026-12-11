/**
 * Base Open Graph content
 *
 * 基础 Open Graph 内容
 */
export interface BaseSeoContent {
  /**
   * The title of the object as it should appear within the graph, e.g. `The
   * Rock`, without any branding such as your site name
   *
   * 文章的标题，不包含任何品牌，例如你的网站名称。
   */
  'og:title': string

  /**
   * The type of the object, e.g. `video.movie`. Depending on the type you
   * specify, other properties may also be required.
   *
   * 页面类型，根据你选择类别的不同，可能需要填写其他属性。
   */
  'og:type':
    | 'article'
    | 'book'
    | 'music.album'
    | 'music.playlist'
    | 'music.radio_station'
    | 'music.song'
    | 'profile'
    | 'video.episode'
    | 'video.movie'
    | 'video.other'
    | 'video.tv_show'
    | 'website'

  /**
   * The URL of an image which should represent your object within the graph.
   * Images should be at least 600×315 pixels, ideally 1200×630 pixels or larger
   * (under 5 MB). Keep the aspect ratio around 1.91:1 to avoid cropping. Game
   * icons should be square and at least 600×600 pixels. If you update an image
   * after publishing it, use the new URL, because the old one may be cached.
   *
   * 页面的图片网址。图片应至少为 600×315 像素，但最好是 1200×630 像素或更大的尺寸（大小不超过 5MB）。将长宽比保持在 1.91:1
   * 左右，以避免裁剪。游戏图标应为正方形，且至少为 600×600
   * 像素。如果在发布图片后更新了图片，请使用新网址，因为系统会根据之前的网址缓存图片，可能不会更新图片。
   */
  'og:image': string

  /**
   * The canonical URL of your object that will be used as its permanent ID in
   * the graph, e.g. `http://www.imdb.com/title/tt0117500/`
   *
   * 页面的权威链接。此标签应该是未加修饰的网址，没有会话变量、用户识别参数或计数器。此网址的“赞”和“分享”将在此网址中汇总。例如，移动域网址应将桌面版网址指定为权威链接，用于跨不同页面版本汇总“赞”和“分享”。
   */
  'og:url': string
}

/**
 * Simple Open Graph content
 *
 * 简单 Open Graph 内容
 */
export interface SimpleSeoContent extends BaseSeoContent {
  /**
   * A URL to an audio file to accompany this object
   *
   * 可选的音频文件
   */
  'og:audio'?: string

  /**
   * A URL to a video file that complements this object
   *
   * 可选的视频文件
   */
  'og:video'?: string

  /**
   * A one to two sentence description of your object
   *
   * 内容的简略说明，通常为 2-4 个句子
   */
  'og:description': string

  /**
   * The word that appears before the object's title in a sentence. An enum of
   * `a`, `an`, `the`, `""` and `auto`. If `auto` is chosen, the consumer of
   * your data should choose between `a` or `an`. Default is `""` (blank).
   *
   * 当文章出现在句子中时，前面的量词
   */
  'og:determiner'?: '' | 'a' | 'an' | 'auto' | 'the'

  /**
   * The locale these tags are marked up in. Of the format `language_TERRITORY`.
   * Default is `en_US`.
   *
   * 页面使用的语言
   */
  'og:locale': string

  /**
   * An array of other locales this page is available in
   *
   * 页面支持的语言
   */
  'og:locale:alternate': string[]

  /**
   * If your object is part of a larger web site, the name which should be
   * displayed for the overall site, e.g. `IMDb`
   *
   * 网站名称
   */
  'og:site_name': string
}

/**
 * Open Graph content of an article
 *
 * 文章的 Open Graph 内容
 */
export interface ArticleSeoContent extends SimpleSeoContent {
  /**
   * When the article was first published
   *
   * 文章发表时间
   */
  'article:published_time'?: string

  /**
   * When the article was last changed
   *
   * 文章上次修改时间
   */
  'article:modified_time'?: string

  /**
   * When the article is out of date after
   *
   * 文章过期时间
   */
  'article:expiration_time'?: string

  /**
   * Writers of the article
   *
   * 文章作者
   */
  'article:author'?: string

  /**
   * A high-level section name, e.g. `Technology`
   *
   * 文章章节
   */
  'article:section'?: string

  /**
   * Tag words associated with this article
   *
   * 文章标签
   */
  'article:tag'?: string[]
}

/**
 * Open Graph content of Facebook
 *
 * Facebook 的 Open Graph 内容
 */
export interface FacebookSeoContent extends SimpleSeoContent {
  /**
   * The app ID that Facebook uses for analytics
   *
   * 进行 Facebook 成效分析所使用的应用编号
   */
  'fb:app_id': string
}

/**
 * Twitter card content
 *
 * Twitter 卡片内容
 */
export interface TwitterSeoContent extends SimpleSeoContent {
  /**
   * The card type
   *
   * 卡片的类型
   */
  'twitter:card'?: 'app' | 'player' | 'summary_large_image' | 'summary'

  /**
   * Username of the website
   *
   * 网站的 Twitter 用户名
   */
  'twitter:site': string

  /**
   * Username of the content creator
   *
   * 内容创作者的 Twitter 用户名
   */
  'twitter:creator': string

  /**
   * A text description of the image conveying the essential nature of an image
   * to users who are visually impaired. Maximum 420 characters.
   *
   * 图片替代文字
   */
  'twitter:image:alt': string
}

/**
 * Extra Open Graph content
 *
 * 额外的 Open Graph 内容
 */
export interface ExtendedSeoContent extends SimpleSeoContent {
  /**
   * Page update time
   *
   * 网站更新时间
   */
  'og:updated_time': string

  /**
   * Whether to enable rich attachment
   *
   * 是否启用富媒体
   */
  'og:rich_attachment': 'false' | 'true'

  /**
   * Age restrictions of the content
   *
   * 内容年龄限制
   */
  'og:restrictions:age': string
}

/**
 * All supported SEO content
 *
 * 所有支持的 SEO 内容
 */
export type SeoContent =
  | ArticleSeoContent
  | ExtendedSeoContent
  | FacebookSeoContent
  | SimpleSeoContent
  | TwitterSeoContent
