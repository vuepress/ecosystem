import { encodeData, entries, fromEntries } from '@vuepress/helper'
import {
  generatePageIndex,
  getLocaleLanguage,
  isPageIndexable,
  prepareSearchIndex as prepareIndex,
  prepareStore as preparePathStore,
  prepareWorkerOptions as prepareSortStrategy,
  runDevSearchUpdate,
  writeDevSearchFiles,
} from '@vuepress/search-helper'
import type {
  PathStore,
  SearchIndexStore as BaseSearchIndexStore,
} from '@vuepress/search-helper'
import { addAll, discard, vacuum } from 'slimsearch'
import type { App, Page } from 'vuepress/core'

import type { SearchIndex } from '../shared/index.js'
import { createLocaleIndex } from './generateIndex.js'
import type { SlimSearchPluginOptions } from './options.js'
import { TEMP_DIR } from './utils.js'

type SearchIndexStore = BaseSearchIndexStore<SearchIndex>

/**
 * Encode a SlimSearch index into a string that the client can decode.
 *
 * A SlimSearch index is JSON serializable on its own, so it only needs to be
 * compressed and encoded.
 *
 * 将 SlimSearch 索引编码为客户端可以解码的字符串。
 *
 * SlimSearch 索引本身即可 JSON 序列化，因此只需压缩后编码。
 *
 * @param index - Live index / 实时的索引
 * @returns Encoded index / 编码后的索引
 */
export const encodeIndex = (index: SearchIndex): string =>
  encodeData(JSON.stringify(index))

const prepareOptions = { tempDir: TEMP_DIR, encode: encodeIndex }

/**
 * Write the path store of the plugin into a temp file.
 *
 * 将插件的路径存储写入临时文件。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param store - Path store / 路径存储
 */
export const prepareStore = async (
  app: App,
  store: PathStore,
): Promise<void> => {
  await preparePathStore(app, TEMP_DIR, store)
}

/**
 * Write the search indexes of every locale as temp chunks.
 *
 * 将所有语言环境的搜索索引写入临时分块。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param searchIndexStore - Index store / 索引存储
 */
export const prepareSearchIndex = async (
  app: App,
  searchIndexStore: SearchIndexStore,
): Promise<void> => {
  await prepareIndex(app, prepareOptions, searchIndexStore)
}

/**
 * Write the worker options into a temp file.
 *
 * 将工作线程选项写入临时文件。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 */
export const prepareWorkerOptions = async (
  app: App,
  options: SlimSearchPluginOptions,
): Promise<void> => {
  const languages = fromEntries(
    entries(app.options.locales).map(([localePath]) => [
      localePath,
      getLocaleLanguage(app, localePath),
    ]),
  )

  await prepareSortStrategy(
    app,
    TEMP_DIR,
    options.sortStrategy ?? 'max',
    languages,
  )
}

/** Context of the dev server. 开发服务器的上下文。 */
export interface DevContext {
  /** Index store 索引存储 */
  searchIndexStore: SearchIndexStore
  /** Path store 路径存储 */
  store: PathStore
  /** Index ids of each page 每个页面的索引 id */
  indexesByPage: Map<string, string[]>
}

/**
 * Remove the search index of a single page in dev mode.
 *
 * 在开发模式下移除单个页面的搜索索引。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param context - Dev context / 开发环境上下文
 * @param page - The page to remove / 需要移除的页面
 */
const removeSearchIndexInternal = async (
  app: App,
  { searchIndexStore, store, indexesByPage }: DevContext,
  page: Page<{ excerpt?: string }>,
): Promise<void> => {
  const { pathLocale } = page
  const ids = indexesByPage.get(page.path) ?? []

  indexesByPage.delete(page.path)
  store.deletePath(page.path)

  const localeSearchIndex = searchIndexStore[pathLocale]

  // The locale has no index when none of its pages is indexed, so there is
  // nothing to remove and no temp chunk to rewrite
  if (!localeSearchIndex) return

  for (const id of ids) discard(localeSearchIndex, id)

  await vacuum(localeSearchIndex)

  // An emptied locale has no index at all, so its chunk has to be removed and
  // it must no longer appear in the registry
  if (localeSearchIndex.documentCount === 0)
    Reflect.deleteProperty(searchIndexStore, pathLocale)

  await writeDevSearchFiles(app, prepareOptions, searchIndexStore, store, [
    pathLocale,
  ])
}

/**
 * Update the search index of a single page in dev mode.
 *
 * The index ids of a page are tracked in `indexesByPage`, so that its stale
 * documents can be removed before the new ones are added.
 *
 * The documents of the previous revision are keyed by its own path and locale,
 * both of which change together with the path, so they are removed through
 * `oldPage` when it is provided.
 *
 * 在开发模式下更新单个页面的搜索索引。
 *
 * 页面的索引 id 会被记录在 `indexesByPage` 中，从而可以在添加新文档之前移除其过期文档。
 *
 * 页面上一版本的文档以该版本自身的路径和语言环境为键，而两者都会随路径一起变化，因此在提供 `oldPage` 时会先移除它们。
 *
 * @default null
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 * @param context - Dev context / 开发环境上下文
 * @param page - The page to update / 需要更新的页面
 * @param oldPage - Previous revision of the page, `null` when the page is
 *   created / 页面的上一版本，页面被创建时为 `null`
 */
const updateSearchIndexInternal = async (
  app: App,
  options: SlimSearchPluginOptions,
  context: DevContext,
  page: Page<{ excerpt?: string }>,
  oldPage?: Page<{ excerpt?: string }> | null,
): Promise<void> => {
  const { searchIndexStore, store, indexesByPage } = context

  if (
    oldPage &&
    (oldPage.path !== page.path || oldPage.pathLocale !== page.pathLocale)
  )
    await removeSearchIndexInternal(app, context, oldPage)

  // A page that is filtered out or disables search must not be indexed, and the
  // documents left from when it was indexable have to be removed
  if (!isPageIndexable(page, options.filter)) {
    await removeSearchIndexInternal(app, context, page)
    return
  }

  const pageIndexes = generatePageIndex(page, store, options)
  const { pathLocale } = page

  // A locale without any indexed page has no index yet, so it is created on
  // demand, e.g. when the first page of a locale is added during a hot reload
  const localeSearchIndex =
    searchIndexStore[pathLocale] ?? createLocaleIndex(app, options, pathLocale)
  searchIndexStore[pathLocale] = localeSearchIndex

  // Remove previous index
  for (const id of indexesByPage.get(page.path) ?? [])
    discard(localeSearchIndex, id)

  indexesByPage.set(
    page.path,
    pageIndexes.map(({ id }) => id),
  )

  addAll(localeSearchIndex, pageIndexes)

  await vacuum(localeSearchIndex)

  await writeDevSearchFiles(app, prepareOptions, searchIndexStore, store, [
    pathLocale,
  ])
}

/**
 * Remove the search index of a single page in dev mode.
 *
 * The removal is serialized with other dev updates sharing the same path store,
 * so that index mutations and temp file writes do not interleave.
 *
 * 在开发模式下移除单个页面的搜索索引。
 *
 * 移除操作会与共享同一路径存储的其他开发更新串行执行，因此索引修改与临时文件写入不会交错。
 *
 * @param app - VuePress app VuePress 应用实例
 * @param context - Dev context 开发环境上下文
 * @param page - The page to remove 需要移除的页面
 * @returns A promise that resolves when the removal completes / 移除完成时兑现的
 *   Promise
 */
export const removeSearchIndex = (
  app: App,
  context: DevContext,
  page: Page<{ excerpt?: string }>,
): Promise<void> =>
  runDevSearchUpdate(context.store, () =>
    removeSearchIndexInternal(app, context, page),
  )

/**
 * Update the search index of a single page in dev mode.
 *
 * The update is serialized with other dev updates sharing the same path store,
 * so that index mutations and temp file writes do not interleave.
 *
 * 在开发模式下更新单个页面的搜索索引。
 *
 * 更新操作会与共享同一路径存储的其他开发更新串行执行，因此索引修改与临时文件写入不会交错。
 *
 * @param app - VuePress app VuePress 应用实例
 * @param options - Plugin options 插件选项
 * @param context - Dev context 开发环境上下文
 * @param page - The page to update 需要更新的页面
 * @param oldPage - Previous revision of the page, `null` when the page is
 *   created 页面的上一版本，页面被创建时为 `null`
 * @returns A promise that resolves when the update completes / 更新完成时兑现的 Promise
 */
export const updateSearchIndex = (
  app: App,
  options: SlimSearchPluginOptions,
  context: DevContext,
  page: Page<{ excerpt?: string }>,
  oldPage?: Page<{ excerpt?: string }> | null,
): Promise<void> =>
  runDevSearchUpdate(context.store, () =>
    updateSearchIndexInternal(app, options, context, page, oldPage),
  )
