import { Logger } from '@vuepress/helper'
import type { Plugin, PluginObject } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { GoogleAnalyticsPluginOptions } from '../shared/index.js'

const __dirname = import.meta.dirname

const PLUGIN_NAME = '@vuepress/plugin-google-analytics'

const logger = new Logger(PLUGIN_NAME)

/**
 * Google Analytics plugin for VuePress
 *
 * VuePress 的 Google Analytics 插件
 *
 * Integrates Google Analytics 4 tracking into VuePress applications. Only
 * active in production builds unless debug mode is enabled.
 *
 * 集成 Google Analytics 4 追踪到 VuePress 应用中。 仅在生产构建时启用，除非开启调试模式。
 *
 * @example
 *   import { googleAnalyticsPlugin } from '@vuepress/plugin-google-analytics'
 *
 *   export default {
 *     plugins: [
 *       googleAnalyticsPlugin({
 *         id: 'G-XXXXXXXXXX',
 *       }),
 *     ],
 *   }
 */
export const googleAnalyticsPlugin =
  (options: GoogleAnalyticsPluginOptions): Plugin =>
  (app) => {
    const plugin: PluginObject = {
      name: PLUGIN_NAME,
    }

    if (!options.id) {
      logger.warn("'id' is required")
      return plugin
    }

    // returns an empty plugin in dev mode when debug mode is not enabled
    if (app.env.isDev && !options.debug) return plugin

    return {
      ...plugin,

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),

      define: {
        __GA_OPTIONS__: options,
      },
    }
  }
