import { addViteSsrNoExternal, getFullLocaleConfig } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { backToTopLocaleInfo } from './locales.js'
import { PLUGIN_NAME, logger } from './logger.js'
import type { BackToTopPluginOptions } from './options.js'

const __dirname = import.meta.dirname

/**
 * Back to top plugin
 *
 * 返回顶部插件
 *
 * @example
 *   import { backToTopPlugin } from '@vuepress/plugin-back-to-top'
 *
 *   export default {
 *     plugins: [backToTopPlugin()],
 *   }
 */
export const backToTopPlugin =
  (options: BackToTopPluginOptions = {}): Plugin =>
  (app) => {
    if (app.env.isDebug) logger.info('Options', options)

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __BACK_TO_TOP_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          default: backToTopLocaleInfo,
          config: options.locales,
        }),
        __BACK_TO_TOP_PROGRESS__: options.progress ?? true,
        __BACK_TO_TOP_THRESHOLD__: options.threshold ?? 100,
      }),

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
