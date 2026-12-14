import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { ThemeData } from '../shared/index.js'
import { prepareThemeData } from './prepareThemeData.js'

const __dirname = import.meta.dirname

/**
 * Options of `@vuepress/plugin-theme-data`
 *
 * `@vuepress/plugin-theme-data` 的选项
 */
export interface ThemeDataPluginOptions {
  /**
   * Theme data to be used in client side
   *
   * 要在客户端使用的主题数据
   */
  themeData: ThemeData
}

/**
 * Theme data plugin
 *
 * 主题数据插件
 *
 * Generate theme data and provide it to the client side.
 *
 * 生成主题数据并将其提供给客户端。
 *
 * @example
 *   import { themeDataPlugin } from '@vuepress/plugin-theme-data'
 *
 *   export default {
 *     plugins: [
 *       themeDataPlugin({
 *         themeData: {
 *           // theme data
 *         },
 *       }),
 *     ],
 *   }
 */
export const themeDataPlugin = ({
  themeData,
}: ThemeDataPluginOptions): Plugin => ({
  name: '@vuepress/plugin-theme-data',

  clientConfigFile: path.resolve(__dirname, '../client/config.js'),

  onPrepared: (app) => prepareThemeData(app, themeData),
})
