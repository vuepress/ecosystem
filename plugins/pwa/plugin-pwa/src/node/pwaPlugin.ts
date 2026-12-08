import {
  addViteOptimizeDepsExclude,
  addViteSsrNoExternal,
  customizeDevServer,
} from '@vuepress/helper'
import type { PluginFunction } from 'vuepress/core'

import { generateManifest } from './generateManifest.js'
import { generateServiceWorker } from './generateServiceWorker.js'
import { getManifest } from './getManifest.js'
import { appendBase } from './helper.js'
import { injectLinksToHead } from './injectLinksToHead.js'
import { PLUGIN_NAME, logger } from './logger.js'
import type { PwaPluginOptions } from './options.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'

/**
 * PWA plugin
 *
 * PWA 插件
 *
 * @example
 *   import { pwaPlugin } from '@vuepress/plugin-pwa'
 *
 *   export default {
 *     plugins: [
 *       pwaPlugin({
 *         showInstall: true,
 *         manifest: {
 *           name: 'My PWA App',
 *         },
 *         update: 'hint',
 *       }),
 *     ],
 *   }
 *
 * @param options - Plugin options / 插件选项
 * @returns VuePress plugin / VuePress 插件
 */
export const pwaPlugin =
  (options: PwaPluginOptions = {}): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const { shouldPrefetch } = app.options
    const { base } = app.siteData

    const resolvedOptions = options.appendBase
      ? appendBase(base, options)
      : options

    if (shouldPrefetch !== false) {
      logger.warn(
        'The plugin will register service worker to handle assets, so we recommend you to set "shouldPrefetch: false" in VuePress config file.',
      )
    }

    injectLinksToHead(app, resolvedOptions)

    return {
      name: PLUGIN_NAME,

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteOptimizeDepsExclude(bundlerOptions, app, [
          'mitt',
          'register-service-worker',
        ])
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')

        customizeDevServer(bundlerOptions, app, {
          path: '/manifest.webmanifest',
          response: async (_, response) => {
            response.setHeader('Content-Type', 'application/manifest+json')

            return JSON.stringify(await getManifest(app, resolvedOptions))
          },
          errMsg: 'Unexpected manifest generation error',
        })
      },

      onGenerated: async () => {
        await generateManifest(app, resolvedOptions)
        await generateServiceWorker(app, resolvedOptions)
      },

      clientConfigFile: () => prepareClientConfigFile(app, resolvedOptions),
    }
  }
