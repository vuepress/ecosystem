import type { PluginObject } from 'vuepress/core'

import type { RemovePwaPluginOptions } from './options.js'
import { generateEmptyServiceWorker } from './serviceWorkerContent.js'

/**
 * VuePress plugin to remove PWA service workers
 *
 * VuePress 插件，用于移除 PWA service workers
 *
 * @example
 *   import { removePwaPlugin } from '@vuepress/plugin-remove-pwa'
 *
 *   export default {
 *     plugins: [
 *       removePwaPlugin({
 *         cachePatterns: ['workbox-precache'],
 *         swLocation: 'service-worker.js',
 *       }),
 *     ],
 *   }
 */
export const removePwaPlugin = ({
  swLocation = 'service-worker.js',
  cachePatterns = [],
}: RemovePwaPluginOptions): PluginObject => ({
  name: '@vuepress/plugin-remove-pwa',

  onGenerated: async (app) => {
    await generateEmptyServiceWorker(app, swLocation, cachePatterns)
  },
})
