/**
 * Chinese script of a language tag
 *
 * 语言标签的中文书写系统
 */
type ChineseScript = 'simplified' | 'traditional'

/**
 * Subtags of a Chinese language tag that are written in Traditional Chinese
 *
 * 使用繁体中文的中文语言标签子标签
 */
const TRADITIONAL_CHINESE_SUBTAGS = new Set(['hant', 'hk', 'mo', 'tw'])

/**
 * Resolve the Chinese script of a language tag
 *
 * A Chinese tag is treated as Simplified Chinese unless it carries a
 * Traditional Chinese script or region subtag, so `zh`, `zh-Hans`, `zh-CN` and
 * `zh-SG` are Simplified, while `zh-Hant`, `zh-TW`, `zh-HK` and `zh-MO` are
 * Traditional.
 *
 * 判断语言标签的中文书写系统
 *
 * 除非语言标签带有繁体中文的书写系统或地区子标签，否则中文标签会被视为简体中文，因此 `zh`、`zh-Hans`、`zh-CN`、`zh-SG`
 * 为简体，`zh-Hant`、`zh-TW`、`zh-HK`、`zh-MO` 为繁体。
 *
 * @param lang - The language tag / 语言标签
 * @returns The Chinese script, or `undefined` when the language is not Chinese
 *   / 中文书写系统，非中文时为 `undefined`
 */
export const getChineseScript = (lang: string): ChineseScript | undefined => {
  const [language, ...subtags] = lang.toLowerCase().split('-')

  if (language !== 'zh') return undefined

  return subtags.some((subtag) => TRADITIONAL_CHINESE_SUBTAGS.has(subtag))
    ? 'traditional'
    : 'simplified'
}

/**
 * Options to resolve the language of a comment provider
 *
 * 解析评论服务语言的选项
 */
export interface CommentLanguageOptions<T extends string> {
  /**
   * Languages supported by the comment provider
   *
   * 评论服务支持的语言
   */
  supportedLanguages: readonly T[]

  /**
   * The language the comment provider uses for Simplified Chinese
   *
   * 评论服务显示简体中文时使用的语言
   */
  simplifiedChineseLanguage: T

  /**
   * The language the comment provider uses for Traditional Chinese
   *
   * 评论服务显示繁体中文时使用的语言
   */
  traditionalChineseLanguage: T

  /**
   * The language the comment provider uses when nothing matches
   *
   * 无匹配语言时评论服务使用的语言
   */
  fallbackLanguage: T
}

/**
 * Resolve the language a comment provider should use for a site language
 *
 * An exactly supported language keeps its own regional variant, so a provider
 * that ships `zh-HK` receives `zh-HK` rather than another Traditional Chinese
 * variant. Otherwise a Chinese language is mapped to the closest Chinese
 * variant the provider supports, a non-Chinese language falls back to its
 * language code, and anything else receives the fallback language.
 *
 * 解析评论服务应使用的语言
 *
 * 支持的语言会保留自身的地区变体，因此支持 `zh-HK` 的评论服务会收到 `zh-HK`
 * 而非其它繁体中文变体。否则中文语言会映射到评论服务支持的最接近的中文变体，非中文语言会回退到其语言代码，其余则使用回退语言。
 *
 * @param lang - The language tag of the site / 站点的语言标签
 * @param options - The languages of the comment provider / 评论服务的语言配置
 * @returns The language passed to the comment provider / 传给评论服务的语言
 */
export const resolveCommentLanguage = <T extends string>(
  lang: string,
  {
    fallbackLanguage,
    simplifiedChineseLanguage,
    supportedLanguages,
    traditionalChineseLanguage,
  }: CommentLanguageOptions<T>,
): T => {
  const normalizedLang = lang.toLowerCase()
  const supportedLanguage = supportedLanguages.find(
    (item) => item.toLowerCase() === normalizedLang,
  )

  if (supportedLanguage) return supportedLanguage

  const chineseScript = getChineseScript(lang)

  if (chineseScript) {
    return chineseScript === 'simplified'
      ? simplifiedChineseLanguage
      : traditionalChineseLanguage
  }

  const [shortCode] = normalizedLang.split('-')

  return (
    supportedLanguages.find((item) => item.toLowerCase() === shortCode) ??
    fallbackLanguage
  )
}
