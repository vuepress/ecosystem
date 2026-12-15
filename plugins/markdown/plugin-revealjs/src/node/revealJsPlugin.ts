import {
  addViteOptimizeDepsExclude,
  addViteSsrExternal,
  addViteSsrNoExternal,
  getFullLocaleConfig,
} from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'

import { revealJsLocaleInfo } from './locales.js'
import type { RevealJsPluginOptions } from './options.js'
import {
  prepareClientConfigFile,
  prepareRevealJsEntry,
} from './prepare/index.js'
import { revealJs } from './revealJs.js'
import { PLUGIN_NAME } from './utils.js'

/**
 * Reveal.js plugin for VuePress
 *
 * VuePress reveal.js 插件
 *
 * @example
 *   import { revealJsPlugin } from '@vuepress/plugin-revealjs'
 *
 *   export default {
 *     plugins: [
 *       revealJsPlugin({
 *         plugins: ['highlight', 'math'],
 *         themes: ['auto', 'black'],
 *         layout: 'SlidePage',
 *       }),
 *     ],
 *   }
 *
 * @default plugins: []
 * @default themes: ['auto']
 * @default layout: 'SlidePage'
 * @default locales: {}
 * @param plugins - Built-in plugins to enable / 要启用的内置插件
 * @param themes - Themes to enable / 要启用的主题
 * @param layout - Layout component name / 布局组件名称
 * @param locales - Locales of the navigation button labels / 导航按钮标签的多语言配置
 * @returns VuePress plugin / VuePress 插件
 */
export const revealJsPlugin =
  ({
    plugins = [],
    themes = ['auto'],
    layout = 'SlidePage',
    locales,
  }: RevealJsPluginOptions = {}): Plugin =>
  (app) => ({
    name: PLUGIN_NAME,

    define: () => ({
      __REVEALJS_LOCALES__: getFullLocaleConfig({
        app,
        name: PLUGIN_NAME,
        default: revealJsLocaleInfo,
        config: locales,
      }),
    }),

    extendsBundlerOptions: (bundlerOptions, bundlerApp) => {
      addViteOptimizeDepsExclude(bundlerOptions, bundlerApp, [
        'reveal.js',
        'reveal.js/plugin/markdown',
        ...plugins.map((plugin) => `reveal.js/plugin/${plugin}`),
      ])

      addViteSsrExternal(bundlerOptions, bundlerApp, 'reveal.js')
      addViteSsrNoExternal(bundlerOptions, bundlerApp, '@vuepress/helper')
    },

    extendsMarkdown: (md) => {
      md.use(revealJs)
    },

    onPrepared: async () => prepareRevealJsEntry(app, plugins),
    clientConfigFile: (): Promise<string> =>
      prepareClientConfigFile(app, themes, layout),
  })
