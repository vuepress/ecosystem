import {
  Logger,
  addViteSsrExternal,
  addViteSsrNoExternal,
  deepAssign,
  getFullLocaleConfig,
} from '@vuepress/helper'
import type { Plugin } from 'vuepress'
import { colors, getDirname, path } from 'vuepress/utils'

import type {
  MeiliSearchLocaleTranslations,
  MeiliSearchOptions,
} from '../shared/index.js'
import { localeInfo } from './locales.js'

/**
 * Options of `@vuepress/plugin-meilisearch`
 *
 * `@vuepress/plugin-meilisearch` 的选项
 */
export type MeiliSearchPluginOptions = MeiliSearchOptions

const __dirname = getDirname(import.meta.url)

const PLUGIN_NAME = '@vuepress/plugin-meilisearch'

const logger = new Logger(PLUGIN_NAME)

/**
 * Create a MeiliSearch search plugin
 *
 * 创建 MeiliSearch 搜索插件
 *
 * The plugin delegates the search box to `meilisearch-docsearch` and injects
 * the options and the locale translations into the client app.
 *
 * 该插件将搜索框委托给 `meilisearch-docsearch`，并将选项与语言环境翻译注入客户端应用。
 *
 * @example
 *   import { meilisearchPlugin } from '@vuepress/plugin-meilisearch'
 *
 *   export default {
 *     plugins: [
 *       meilisearchPlugin({
 *         host: 'https://search.example.com',
 *         apiKey: 'your-api-key',
 *         indexUid: 'docs',
 *       }),
 *     ],
 *   }
 */
export const meilisearchPlugin =
  ({
    locales = {},
    translations: rootTranslations,
    ...options
  }: MeiliSearchPluginOptions): Plugin =>
  (app) => {
    if (!options.host || !options.apiKey || !options.indexUid) {
      logger.error(
        `${colors.cyan('host')}, ${colors.cyan('apiKey')} and ${colors.cyan('indexUid')} options are required!`,
      )

      return { name: PLUGIN_NAME }
    }

    return {
      name: PLUGIN_NAME,

      define: {
        __ML_SEARCH_LOCALES__:
          getFullLocaleConfig<MeiliSearchLocaleTranslations>({
            app,
            name: PLUGIN_NAME,
            default: localeInfo,
            config: {
              ...locales,
              '/': deepAssign({}, rootTranslations ?? {}, locales['/'] ?? {}),
            },
          }),
        __ML_SEARCH_OPTIONS__: options,
      },

      extendsBundlerOptions: (bundlerOptions, bundlerApp) => {
        addViteSsrExternal(bundlerOptions, bundlerApp, 'meilisearch-docsearch')
        addViteSsrNoExternal(bundlerOptions, bundlerApp, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
