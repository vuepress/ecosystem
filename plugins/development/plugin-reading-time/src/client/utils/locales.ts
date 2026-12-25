import type {
  ReadingTime,
  ReadingTimePluginLocaleData,
} from '../../shared/index.js'

/**
 * Get reading time locale text
 *
 * 获取阅读时间本地化文字
 *
 * @example
 *   getReadingTimeLocale(
 *     { minutes: 2.5, words: 500 },
 *     {
 *       subMinute: 'Less than 1 min',
 *       word: '$word words',
 *       time: '$time min',
 *     },
 *   )
 *   // { time: "3 min", words: "500 words" }
 *
 * @param readingTime - Reading time data / 阅读时间数据
 * @param locale - Locale config / 多语言配置
 * @returns Localized reading time text / 本地化的阅读时间文本
 */
export const getReadingTimeLocale = (
  readingTime: ReadingTime,
  locale: ReadingTimePluginLocaleData,
): { time: string; words: string } => {
  const { minutes, words } = readingTime
  const { subMinute, word, time } = locale

  return {
    time:
      minutes < 1
        ? subMinute
        : time.replace('$time', Math.round(minutes).toString()),
    words: word.replace('$word', words.toString()),
  }
}
