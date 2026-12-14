import { addViteSsrNoExternal } from '@vuepress/helper'
import type { PluginFunction } from 'vuepress/core'
import { path } from 'vuepress/utils'

const __dirname = import.meta.dirname

/**
 * NProgress plugin for VuePress
 *
 * VuePress 的 NProgress 插件
 *
 * @example
 *   import { nprogressPlugin } from '@vuepress/plugin-nprogress'
 *
 *   export default {
 *     plugins: [nprogressPlugin()],
 *   }
 */
export const nprogressPlugin = (): PluginFunction => (app) => ({
  name: '@vuepress/plugin-nprogress',

  extendsBundlerOptions: (bundlerOptions: unknown) => {
    addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
  },

  clientConfigFile: path.resolve(__dirname, '../client/config.js'),
})
