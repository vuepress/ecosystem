/**
 * @see https://schema.org/Person
 *
 * Schema.org `Person`
 *
 * Schema.org 的 `Person`
 */
export interface PersonSchema extends Record<string, unknown> {
  '@type': 'Person'

  /**
   * Person name
   *
   * 人物姓名
   */
  'name': string

  /**
   * Person URL
   *
   * 人物链接
   *
   * @recommended
   */
  'url'?: string
}

/**
 * @tutorial https://developers.google.com/search/docs/appearance/structured-data/article#structured-data-type-definitions
 * @see https://schema.org/CreativeWork
 *
 * Schema.org `CreativeWork`
 *
 * Schema.org 的 `CreativeWork`
 */
export interface CreativeWorkSchema extends Record<string, unknown> {
  '@type': 'CreativeWork'

  /**
   * An abstract is a short description that summarizes a CreativeWork
   *
   * 摘要，用于简要概括该作品
   */
  'abstract'?: string

  /**
   * The author of this content or rating
   *
   * 该内容或评分的作者
   */
  'author': PersonSchema[]

  /**
   * Text of a notice appropriate for describing the copyright aspects of this
   * Creative Work, ideally indicating the owner of the copyright for the Work
   *
   * 描述该作品版权信息的声明文本，最好指明作品的版权所有者
   */
  'copyrightNotice'?: string

  /**
   * Article title
   *
   * No more than 110 characters
   *
   * 文章标题
   *
   * 不超过 110 个字符
   */
  'headline': string

  /**
   * Publication date
   *
   * 发布日期
   *
   * @recommended
   */
  'datePublished'?: string

  /**
   * Last modified date
   *
   * 最后修改日期
   *
   * @recommended
   */
  'dateModified'?: string

  /**
   * Word count of the work
   *
   * 作品的字数
   */
  'wordCount'?: number
}

/**
 * @tutorial https://developers.google.com/search/docs/appearance/structured-data/article#structured-data-type-definitions
 * @see https://schema.org/Article
 *
 * Schema.org `Article`
 *
 * Schema.org 的 `Article`
 */
export interface ArticleSchema extends Omit<CreativeWorkSchema, 'type'> {
  '@context': 'https://schema.org'
  '@type': 'Article'
}

/**
 * @tutorial https://developers.google.com/search/docs/appearance/structured-data/article#structured-data-type-definitions
 * @see https://schema.org/BlogPosting
 *
 * Schema.org `BlogPosting`
 *
 * Schema.org 的 `BlogPosting`
 */
export interface BlogPostingSchema extends Omit<ArticleSchema, 'type'> {
  '@context': 'https://schema.org'
  '@type': 'BlogPosting'
}

/**
 * @see https://schema.org/WebPage
 *
 * Schema.org `WebPage`
 *
 * Schema.org 的 `WebPage`
 */
export interface WebPageSchema extends Omit<CreativeWorkSchema, 'type'> {
  '@context': 'https://schema.org'
  '@type': 'WebPage'

  /**
   * Name of the page
   *
   * 页面名称
   */
  'name'?: string

  /**
   * Description of the page
   *
   * 页面的描述
   */
  'description'?: string
}
