const CJK_LANG_REGEXP = /^(?:zh|ja|ko)\b/iu

/**
 * Check whether a language tag is Chinese, Japanese or Korean
 *
 * 判断语言标签是否属于中文、日文或韩文
 *
 * @example
 *   import { isCJKLang } from '@vuepress/search-helper/client'
 *
 *   isCJKLang('zh-CN') // true
 *   isCJKLang('en-US') // false
 *
 * @param lang - Language tag / 语言标签
 * @returns Whether the language uses CJK text / 该语言是否使用 CJK 文本
 */
export const isCJKLang = (lang: string): boolean => CJK_LANG_REGEXP.test(lang)
