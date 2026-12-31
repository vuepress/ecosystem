import { fromEntries } from '@vuepress/helper'
import {
  generateSearchWorker,
  getLocaleLanguage,
} from '@vuepress/search-helper'
import type { SearchIndexStore as BaseSearchIndexStore } from '@vuepress/search-helper'
import type { App } from 'vuepress/core'

import type { SearchIndex } from '../shared/index.js'
import type { SlimSearchPluginOptions } from './options.js'
import { encodeIndex } from './prepare.js'
import { WORKER_FILE } from './utils.js'

/**
 * Resolve the language of every locale.
 *
 * The worker has no access to the app, so the language of every locale is
 * embedded into it, in order to restore the index with the same tokenizer that
 * built it.
 *
 * 解析每个语言环境的语言。
 *
 * 工作线程无法访问应用实例，因此每个语言环境的语言都会被嵌入到工作线程中，以便用构建索引时相同的分词器还原索引。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param localePaths - Paths of the locales / 语言环境的路径
 * @returns Language of every locale / 每个语言环境的语言
 */
export const getLocaleLanguages = (
  app: App,
  localePaths: string[],
): Record<string, string> =>
  fromEntries(
    localePaths.map((localePath) => [
      localePath,
      getLocaleLanguage(app, localePath),
    ]),
  )

/**
 * Generate the search worker of the plugin.
 *
 * 生成插件的搜索工作线程。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 * @param searchIndexStore - Index store / 索引存储
 */
export const generateWorker = async (
  app: App,
  options: SlimSearchPluginOptions,
  searchIndexStore: BaseSearchIndexStore<SearchIndex>,
): Promise<void> => {
  const languages = getLocaleLanguages(app, Object.keys(searchIndexStore))

  await generateSearchWorker(app, {
    workerFile: WORKER_FILE,
    outputFile: options.worker ?? 'slimsearch.worker.js',
    indexPlaceholder: '__SLIMSEARCH_INDEX__',
    sortPlaceholder: '__SLIMSEARCH_SORT_STRATEGY__',
    extraPlaceholders: { __SLIMSEARCH_LANGUAGES__: languages },
    encode: encodeIndex,
    sortStrategy: options.sortStrategy,
    searchIndexStore,
  })
}
