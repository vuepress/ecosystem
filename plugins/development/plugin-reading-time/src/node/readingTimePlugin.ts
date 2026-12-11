import { addViteSsrNoExternal, getFullLocaleConfig } from '@vuepress/helper'
import type { Page, PluginFunction } from 'vuepress/core'

import type { ReadingTime } from '../shared/index.js'
import { getReadingTime } from './getReadingTime.js'
import { readingTimeLocaleInfo } from './locales.js'
import { PLUGIN_NAME, logger } from './logger.js'
import type { ReadingTimePluginOptions } from './options.js'

/**
 * Reading time plugin
 *
 * 阅读时间插件
 *
 * @example
 *   import { readingTimePlugin } from '@vuepress/plugin-reading-time'
 *
 *   export default {
 *     plugins: [
 *       readingTimePlugin({
 *         wordsPerMinute: 300,
 *       }),
 *     ],
 *   }
 *
 * @param options - Plugin options
 * @returns VuePress plugin function
 */
const resolveWordsPerMinute = (options: ReadingTimePluginOptions): number => {
  // oxlint-disable-next-line typescript/no-deprecated
  if (options.wordPerMinute !== undefined) {
    // oxlint-disable-next-line no-console
    console.warn(
      `[@vuepress/plugin-reading-time] The \`wordPerMinute\` option is deprecated and will be removed in 2.0.0 stable; it stays compatible during the 2.0 rc series. Use \`wordsPerMinute\` instead.`,
    )
  }

  // oxlint-disable-next-line typescript/no-deprecated
  return options.wordsPerMinute ?? options.wordPerMinute ?? 300
}

export const readingTimePlugin = (
  options: ReadingTimePluginOptions = {},
): PluginFunction => {
  const wordsPerMinute = resolveWordsPerMinute(options)

  return (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __READING_TIME_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          default: readingTimeLocaleInfo,
          config: options.locales,
        }),
      }),

      extendsPage: (page: Page<{ readingTime?: ReadingTime }>) => {
        page.data.readingTime = getReadingTime(page.content, wordsPerMinute)
      },

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },
    }
  }
}
