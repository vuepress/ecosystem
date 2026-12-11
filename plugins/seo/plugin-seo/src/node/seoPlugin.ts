import type { Plugin, PluginFunction } from 'vuepress/core'
import { colors } from 'vuepress/utils'

import type { ExtendPage } from '../typings/index.js'
import { appendSEO } from './appendSEO.js'
import { generateDescription } from './generateDescription.js'
import { generateRobotsTxt } from './generateRobotsTxt.js'
import type { SeoPluginOptions } from './options.js'
import { PLUGIN_NAME, logger } from './utils/index.js'

/**
 * VuePress plugin to generate SEO information
 *
 * VuePress 插件，用于生成 SEO 信息
 *
 * @example
 *   import { seoPlugin } from '@vuepress/plugin-seo'
 *
 *   export default {
 *     plugins: [
 *       seoPlugin({
 *         hostname: 'https://example.com',
 *       }),
 *     ],
 *   }
 */
export const seoPlugin =
  (options: SeoPluginOptions): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const { autoDescription = true, hostname, ...rest } = options

    const plugin: Plugin = { name: PLUGIN_NAME }

    if (!hostname) {
      logger.error(`Option ${colors.magenta('hostname')} is required!`)

      return plugin
    }

    return {
      ...plugin,

      extendsPage: (page: ExtendPage) => {
        if (page.frontmatter.seo ?? true)
          generateDescription(page, autoDescription)
      },

      onInitialized: () => {
        appendSEO(app, { hostname, ...rest })
      },

      onGenerated: () => generateRobotsTxt(app),
    }
  }
