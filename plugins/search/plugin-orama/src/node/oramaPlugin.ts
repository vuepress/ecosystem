import {
  addViteOptimizeDepsInclude,
  addViteSsrNoExternal,
  fromEntries,
  getFullLocaleConfig,
} from '@vuepress/helper'
import {
  PathStore,
  resolveWorkerIdleTimeout,
  searchLocaleInfo,
} from '@vuepress/search-helper'
import type { SearchCustomFieldFormatter } from '@vuepress/search-helper'
import type { App, Page, PluginFunction } from 'vuepress/core'

import type { SearchIndexStore } from '../shared/index.js'
import { getSearchIndexStore } from './generateIndex.js'
import { generateWorker } from './generateWorker.js'
import type { OramaPluginOptions } from './options.js'
import {
  prepareSearchIndex,
  prepareStore,
  prepareWorkerOptions,
  removeSearchIndex,
  updateSearchIndex,
} from './prepare.js'
import { CLIENT_FOLDER, PLUGIN_NAME, logger } from './utils.js'

/**
 * Create an Orama search plugin
 *
 * 创建 Orama 搜索插件
 *
 * The index is built from the pages of the site, serialized into the client
 * bundle and searched by a shared worker in the browser.
 *
 * 索引由站点页面构建，序列化到客户端包中，并在浏览器中由共享的 Worker 进行搜索。
 *
 * @example
 *   import { oramaPlugin } from '@vuepress/plugin-orama'
 *
 *   export default {
 *     plugins: [oramaPlugin({ suggestion: true })],
 *   }
 */
export const oramaPlugin =
  (options: OramaPluginOptions = {}): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const store = new PathStore()
    let searchIndexStore: SearchIndexStore | null = null
    const indexesByPage = new Map<string, string[]>()

    return {
      name: PLUGIN_NAME,

      define: {
        __ORAMA_CUSTOM_FIELDS__: fromEntries(
          options.customFields
            ?.map(({ formatter }, index) =>
              formatter ? [index.toString(), formatter] : null,
            )
            .filter(
              (item): item is [string, SearchCustomFieldFormatter] =>
                item != null,
            ) ?? [],
        ),
        __ORAMA_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          config: options.locales,
          default: searchLocaleInfo,
        }),
        __ORAMA_OPTIONS__: {
          suggestion: options.suggestion ?? true,
          searchDelay: options.searchDelay ?? 150,
          suggestDelay: options.suggestDelay ?? 0,
          queryHistoryCount: options.queryHistoryCount ?? 5,
          resultHistoryCount: options.resultHistoryCount ?? 5,
          hotKeys: options.hotKeys ?? [
            { key: 'k', ctrl: true },
            { key: '/', ctrl: true },
          ],
          worker: options.worker ?? 'orama.worker.js',
          workerIdleTimeout: resolveWorkerIdleTimeout(
            options.workerIdleTimeout,
          ),
        },
      },

      clientConfigFile: () =>
        app.env.isDev
          ? `${CLIENT_FOLDER}config.dev.js`
          : `${CLIENT_FOLDER}config.js`,

      extendsBundlerOptions: (bundlerOptions: unknown, bundlerApp: App) => {
        addViteOptimizeDepsInclude(
          bundlerOptions,
          bundlerApp,
          '@orama/orama',
          true,
        )
        addViteSsrNoExternal(bundlerOptions, bundlerApp, [
          '@orama/orama',
          '@vuepress/helper',
          '@vuepress/search-helper',
          'fflate',
        ])
      },

      onInitialized: async () => {
        searchIndexStore = await getSearchIndexStore(
          app,
          options,
          store,
          indexesByPage,
        )
      },

      onPrepared: async () => {
        const { isBuild, isDev } = app.env

        const promises = [prepareStore(app, store)]

        if (isDev) {
          promises.push(
            prepareSearchIndex(app, searchIndexStore!),
            prepareWorkerOptions(app, options),
          )
        }

        await Promise.all(promises)

        // clean store in build to save memory
        if (isBuild) store.clear()
      },

      onPageUpdated: async (_, type, newPage, oldPage) => {
        if (!(options.hotReload ?? app.env.isDebug)) return

        const context = {
          searchIndexStore: searchIndexStore!,
          store,
          indexesByPage,
        }

        if (type === 'delete') {
          await removeSearchIndex(
            app,
            context,
            oldPage as Page<{ excerpt?: string }>,
          )
        } else {
          await updateSearchIndex(
            app,
            options,
            context,
            newPage as Page<{ excerpt?: string }>,
            oldPage,
          )
        }
      },

      onGenerated: () => generateWorker(app, options, searchIndexStore!),
    }
  }
