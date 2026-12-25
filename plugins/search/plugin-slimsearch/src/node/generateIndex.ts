import { entries } from '@vuepress/helper'
import { collectPageIndex, getLocaleLanguage } from '@vuepress/search-helper'
import type { PathStore } from '@vuepress/search-helper'
import { addAllAsync, createIndex } from 'slimsearch'
import type { App } from 'vuepress/core'

import { INDEX_FIELD_CONFIG, createIndexTokenizer } from '../shared/index.js'
import type {
  IndexItem,
  SearchIndex,
  SearchIndexStore,
} from '../shared/index.js'
import type { SlimSearchPluginOptions } from './options.js'
import { logger } from './utils.js'

// Options that have been reported already, so that each of them is warned
// about once even when the index of a locale is rebuilt (e.g. on hot reload)
const warnedOptions = new Set<string>()

/**
 * Warn about the index options that cannot be embedded into the worker.
 *
 * A function cannot be serialized into the worker template, so the worker falls
 * back to the default tokenizer of the locale language. Silently ignoring the
 * option would make the queries and the index diverge, so it is reported once
 * per locale and option.
 *
 * @param localePath - Path of the locale / 语言环境的路径
 * @param language - Language of the locale / 语言环境的语言
 * @param options - Plugin options / 插件选项
 */
const warnUnserializableOptions = (
  localePath: string,
  language: string,
  options: SlimSearchPluginOptions,
): void => {
  const customOptions: [string, unknown][] = [
    ['indexOptions.tokenize', options.indexOptions?.tokenize],
    ['indexOptions.processTerm', options.indexOptions?.processTerm],
    [
      'indexLocaleOptions.tokenize',
      options.indexLocaleOptions?.[localePath]?.tokenize,
    ],
    [
      'indexLocaleOptions.processTerm',
      options.indexLocaleOptions?.[localePath]?.processTerm,
    ],
  ]

  for (const [name, value] of customOptions) {
    const key = `${localePath}:${name}`

    if (typeof value !== 'function' || warnedOptions.has(key)) continue

    warnedOptions.add(key)

    logger.warn(
      `The \`${name}\` option of locale "${localePath}" is a function, which cannot be embedded into the search worker. It only applies to the index built at build time, so the worker falls back to the default tokenizer of the locale language "${language}" and the query results may not match the index.`,
    )
  }
}

/**
 * Create the SlimSearch index of a locale.
 *
 * 创建某个语言环境的 SlimSearch 索引。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 * @param localePath - Path of the locale / 语言环境的路径
 * @returns SlimSearch index / 该语言环境的 SlimSearch 索引
 */
export const createLocaleIndex = (
  app: App,
  options: SlimSearchPluginOptions,
  localePath: string,
): SearchIndex => {
  const language = getLocaleLanguage(app, localePath)

  warnUnserializableOptions(localePath, language, options)

  // The same tokenizer has to be used for the index and the queries, see
  // the `createIndexTokenizer` helper
  return createIndex<string, IndexItem, IndexItem>({
    tokenize: createIndexTokenizer(language),
    ...options.indexOptions,
    ...options.indexLocaleOptions?.[localePath],
    ...INDEX_FIELD_CONFIG,
  })
}

/**
 * Create the SlimSearch index of every locale.
 *
 * 创建各语言环境的 SlimSearch 索引。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 * @param store - Path store / 路径存储
 * @param indexesByPage - Map to fill with the index ids of each page /
 *   用于填充每个页面索引 id 的映射
 * @returns Index store / 索引存储
 */
export const getSearchIndexStore = async (
  app: App,
  options: SlimSearchPluginOptions,
  store: PathStore,
  indexesByPage: Map<string, string[]>,
): Promise<SearchIndexStore> => {
  const { indexesByLocale } = collectPageIndex(
    app,
    options,
    store,
    indexesByPage,
  )
  const searchIndex: SearchIndexStore = {}

  await Promise.all(
    entries(indexesByLocale).map(async ([localePath, indexes]) => {
      const index = createLocaleIndex(app, options, localePath)

      await addAllAsync(index, indexes)

      searchIndex[localePath] = index
    }),
  )

  return searchIndex
}
