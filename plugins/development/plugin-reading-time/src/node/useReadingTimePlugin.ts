import type { App } from 'vuepress/core'

import type { ReadingTimePluginOptions } from './options.js'
import { readingTimePlugin } from './readingTimePlugin.js'

/**
 * Composition API to use `@vuepress/plugin-reading-time`
 *
 * 使用 `@vuepress/plugin-reading-time` 的组合式 API
 *
 * @example
 *   import { useReadingTimePlugin } from '@vuepress/plugin-reading-time'
 *
 *   export default (options) => (app) => {
 *     useReadingTimePlugin(app, {
 *       wordsPerMinute: 250,
 *     })
 *
 *     return {
 *       name: 'vuepress-plugin-xxx',
 *     }
 *   }
 *
 * @param app - VuePress app instance / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 */
export const useReadingTimePlugin = (
  app: App,
  options: ReadingTimePluginOptions = {},
): void => {
  const { plugins } = app.pluginApi

  if (
    plugins.every((plugin) => plugin.name !== '@vuepress/plugin-reading-time')
  )
    app.use(readingTimePlugin(options))
}

/**
 * Composition API to remove `@vuepress/plugin-reading-time`
 *
 * 移除 `@vuepress/plugin-reading-time` 的组合式 API
 *
 * @example
 *   import { removeReadingTimePlugin } from '@vuepress/plugin-reading-time'
 *
 *   export default (options) => (app) => {
 *     removeReadingTimePlugin(app)
 *
 *     return {
 *       name: 'vuepress-plugin-xxx',
 *     }
 *   }
 *
 * @param app - VuePress app instance / VuePress 应用实例
 */
export const removeReadingTimePlugin = (app: App): void => {
  const { plugins } = app.pluginApi

  const index = plugins.findIndex(
    (plugin) => plugin.name === '@vuepress/plugin-reading-time',
  )

  if (index !== -1) app.pluginApi.plugins.splice(index, 1)
}
