import { customizeDevServer, entries, values } from '@vuepress/helper'
import type { PluginFunction, PluginObject } from 'vuepress/core'
import { isLinkHttp, removeEndingSlash } from 'vuepress/shared'
import { colors } from 'vuepress/utils'

import type { FeedPluginOptions } from '../typings/index.js'
import { addFeedLinks } from './addFeedLinks.js'
import { getFeedFilenames } from './getFeedFilenames.js'
import { getFeedFiles } from './getFeedFiles.js'
import { getFeedOptions } from './getFeedOptions.js'
import { getAtomTemplates, getRSSTemplates } from './getTemplates.js'
import { writeFiles } from './output.js'
import { FEED_GENERATOR, logger } from './utils/index.js'

/**
 * Generate feed files in Atom, JSON and RSS formats
 *
 * The plugin writes the feed files of every enabled format, and injects the
 * feed links into the page head when building the site or when `devServer` is
 * enabled. In the dev server, the feeds are generated from the current pages on
 * each request.
 *
 * 生成 Atom、JSON 和 RSS 格式的 Feed 文件
 *
 * 插件会写出每种启用格式的 Feed 文件，并在构建站点或启用 `devServer` 时把 Feed 链接注入页面 head。在开发服务器中，Feed
 * 会在每次请求时根据当前页面生成。
 *
 * @example
 *   import { feedPlugin } from '@vuepress/plugin-feed'
 *
 *   export default {
 *     plugins: [
 *       feedPlugin({
 *         hostname: 'https://example.com',
 *         atom: true,
 *         json: true,
 *         rss: true,
 *       }),
 *     ],
 *   }
 *
 * @param options - Plugin options / 插件选项
 * @returns VuePress plugin function / VuePress 插件函数
 */
export const feedPlugin =
  (options: FeedPluginOptions): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const plugin: PluginObject = {
      name: FEED_GENERATOR,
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

    if (
      //  no output in root
      !options.atom &&
      !options.json &&
      !options.rss &&
      // no output in every locales
      options.locales &&
      values(options.locales).every(
        ({ atom, json, rss }) => !atom && !json && !rss,
      )
    ) {
      logger.info('No feed output requested, the plugin won’t start!')

      return plugin
    }

    const feedOptions = getFeedOptions(app, options)

    return {
      ...plugin,

      onInitialized: () => {
        if (app.env.isBuild || options.devServer) addFeedLinks(app, feedOptions)
      },

      extendsBundlerOptions: async (config) => {
        if (!options.devServer) return

        const templates = [
          ...(await getAtomTemplates(feedOptions)),
          ...(await getRSSTemplates(feedOptions)),
        ]

        // templates do not depend on pages, so they can be served directly
        for (const [path, content] of templates) {
          customizeDevServer(config, app, {
            path,
            response: (_req, res) => {
              res.setHeader('Content-Type', 'application/xml')

              return Promise.resolve(content)
            },
            errMsg: 'Unexpected feed generation error',
          })
        }

        // feeds depend on pages, so they are generated on every request to
        // include pages created or updated after the bundler setup
        for (const [localePath, localeOptions] of entries(feedOptions)) {
          const { atomOutputFilename, jsonOutputFilename, rssOutputFilename } =
            getFeedFilenames(localeOptions, localePath)
          const feedFiles: [path: string, format: 'atom' | 'json' | 'rss'][] =
            []

          if (localeOptions.atom) feedFiles.push([atomOutputFilename, 'atom'])
          if (localeOptions.json) feedFiles.push([jsonOutputFilename, 'json'])
          if (localeOptions.rss) feedFiles.push([rssOutputFilename, 'rss'])

          for (const [path, format] of feedFiles) {
            customizeDevServer(config, app, {
              path,
              // generate inside a promise so that synchronous errors are
              // caught by `customizeDevServer`
              response: (_req, res) =>
                Promise.resolve().then(() => {
                  const [feedFile] = getFeedFiles(
                    app,
                    {
                      [localePath]: {
                        ...localeOptions,
                        atom: format === 'atom',
                        json: format === 'json',
                        rss: format === 'rss',
                      },
                    },
                    hostname,
                  )

                  if (!feedFile)
                    throw new Error(`Feed file ${path} is not generated`)

                  const [, content, contentType] = feedFile

                  if (!contentType)
                    throw new Error(`Feed file ${path} has no content type`)

                  res.setHeader('Content-Type', contentType)

                  return content
                }),
              errMsg: 'Unexpected feed generation error',
            })
          }
        }
      },

      onGenerated: async () => {
        const [atomTemplates, rssTemplates] = await Promise.all([
          getAtomTemplates(feedOptions),
          getRSSTemplates(feedOptions),
        ])

        await Promise.all([
          ...writeFiles(app, getFeedFiles(app, feedOptions, hostname)),
          ...writeFiles(app, atomTemplates),
          ...writeFiles(app, rssTemplates),
        ])
      },
    }
  }
