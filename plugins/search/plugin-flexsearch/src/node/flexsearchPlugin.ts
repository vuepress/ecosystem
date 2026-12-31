import { createRequire } from 'node:module'

import {
  addViteOptimizeDepsInclude,
  addViteSsrNoExternal,
  chainRspack,
  chainWebpack,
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
import type { FlexSearchPluginOptions } from './options.js'
import {
  prepareSearchIndex,
  prepareStore,
  prepareWorkerOptions,
  removeSearchIndex,
  updateSearchIndex,
} from './prepare.js'
import { CLIENT_FOLDER, PLUGIN_NAME, logger } from './utils.js'

const resolveFlexsearch = (): string =>
  createRequire(import.meta.url).resolve('flexsearch')

/**
 * Create a FlexSearch search plugin
 *
 * 创建 FlexSearch 搜索插件
 *
 * The index is built from the pages of the site, serialized into the client
 * bundle and searched by a shared worker in the browser.
 *
 * 索引由站点页面构建，序列化到客户端包中，并在浏览器中由共享的 Worker 进行搜索。
 *
 * @example
 *   import { flexsearchPlugin } from '@vuepress/plugin-flexsearch'
 *
 *   export default {
 *     plugins: [flexsearchPlugin({ suggestion: true })],
 *   }
 */
export const flexsearchPlugin =
  (options: FlexSearchPluginOptions = {}): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const store = new PathStore()
    let searchIndexStore: SearchIndexStore | null = null
    const indexesByPage = new Map<string, string[]>()

    return {
      name: PLUGIN_NAME,

      define: {
        __FLEXSEARCH_CUSTOM_FIELDS__: fromEntries(
          options.customFields
            ?.map(({ formatter }, index) =>
              formatter ? [index.toString(), formatter] : null,
            )
            .filter(
              (item): item is [string, SearchCustomFieldFormatter] =>
                item != null,
            ) ?? [],
        ),
        __FLEXSEARCH_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          config: options.locales,
          default: searchLocaleInfo,
        }),
        __FLEXSEARCH_OPTIONS__: {
          suggestion: options.suggestion ?? true,
          searchDelay: options.searchDelay ?? 150,
          suggestDelay: options.suggestDelay ?? 0,
          queryHistoryCount: options.queryHistoryCount ?? 5,
          resultHistoryCount: options.resultHistoryCount ?? 5,
          hotKeys: options.hotKeys ?? [
            { key: 'k', ctrl: true },
            { key: '/', ctrl: true },
          ],
          worker: options.worker ?? 'flexsearch.worker.js',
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
          'flexsearch',
          true,
        )
        addViteSsrNoExternal(bundlerOptions, bundlerApp, [
          '@vuepress/helper',
          '@vuepress/search-helper',
          'fflate',
          'flexsearch',
        ])
        // The ESM build of flexsearch contains bare `import.meta.dirname`,
        // which webpack and rspack do not rewrite, so a classic worker can not
        // parse it. Resolve flexsearch to its classic build under webpack and
        // rspack instead.
        chainWebpack(bundlerOptions, bundlerApp, (config) => {
          config.resolve.alias.set('flexsearch$', resolveFlexsearch())
        })

        chainRspack(bundlerOptions, bundlerApp, (config) => {
          config.resolve.alias.set('flexsearch$', resolveFlexsearch())
        })
      },

      onInitialized: () => {
        searchIndexStore = getSearchIndexStore(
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
            // The old page is needed to drop the documents of a page whose
            // path changed, since they were indexed under the old path
            (oldPage as Page<{ excerpt?: string }> | undefined) ?? undefined,
          )
        }
      },

      onGenerated: () => generateWorker(app, options, searchIndexStore!),
    }
  }
