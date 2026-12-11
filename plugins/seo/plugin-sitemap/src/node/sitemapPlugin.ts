import { customizeDevServer } from '@vuepress/helper'
import type { PluginFunction, PluginObject } from 'vuepress/core'
import { isLinkHttp, removeEndingSlash } from 'vuepress/shared'
import { colors } from 'vuepress/utils'

import type { SitemapPluginOptions } from '../typings/index.js'
import { getSiteMap, getSitemapFilename } from './getSitemap.js'
import { getSiteMapTemplate } from './getSitemapTemplate.js'
import { PLUGIN_NAME, logger } from './logger.js'
import { outputSitemap } from './outputSitemap.js'

/**
 * VuePress plugin to generate a sitemap
 *
 * VuePress 插件，用于生成 Sitemap
 *
 * @example
 *   import { sitemapPlugin } from '@vuepress/plugin-sitemap'
 *
 *   export default {
 *     plugins: [
 *       sitemapPlugin({
 *         hostname: 'https://example.com',
 *       }),
 *     ],
 *   }
 */
export const sitemapPlugin =
  (options: SitemapPluginOptions): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const plugin: PluginObject = {
      name: PLUGIN_NAME,
    }

    let hostname = app.env.isDev
      ? options.devHostname || `http://localhost:${app.options.port}`
      : options.hostname

    if (!hostname) {
      logger.error(`Option ${colors.magenta('hostname')} is required!`)

      return plugin
    }

    // make sure hostname do not end with `/`
    hostname = removeEndingSlash(
      isLinkHttp(hostname) ? hostname : `https://${hostname}`,
    )

    const reportedLocales: string[] = []

    return {
      ...plugin,

      extendsBundlerOptions: (config) => {
        if (options.devServer) {
          customizeDevServer(config, app, {
            path: getSitemapFilename(options),
            response: async (_request, response) => {
              response.setHeader('Content-Type', 'application/xml')

              const [, content] = await getSiteMap(
                app,
                options,
                hostname,
                reportedLocales,
              )

              return content
            },
            errMsg: 'Unexpected sitemap generation error',
          })

          const [templatePath, templateContent] = getSiteMapTemplate(options)

          customizeDevServer(config, app, {
            path: templatePath,
            response: (_request, response) => {
              response.setHeader('Content-Type', 'application/xml')

              return Promise.resolve(templateContent)
            },
            errMsg: 'Unexpected sitemap generation error',
          })
        }
      },

      onGenerated: () => outputSitemap(app, options, hostname, reportedLocales),
    }
  }
