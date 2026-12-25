import {
  generatePageIndex,
  isPageIndexable,
  prepareSearchIndex as prepareIndex,
  prepareStore as preparePathStore,
  prepareWorkerOptions as prepareSortStrategy,
  runDevSearchUpdate,
  writeDevSearchFiles,
} from '@vuepress/search-helper'
import type { PathStore } from '@vuepress/search-helper'
import type { App, Page } from 'vuepress/core'

import { encodeIndex } from '../shared/index.js'
import type { SearchIndexStore } from '../shared/index.js'
import { createLocaleIndex } from './generateIndex.js'
import type { FlexSearchPluginOptions } from './options.js'
import { TEMP_DIR } from './utils.js'

const prepareOptions = { tempDir: TEMP_DIR, encode: encodeIndex }

/** Page with the data that is indexed. 带有被索引数据的页面。 */
type IndexablePage = Page<{ excerpt?: string }>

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
  options: FlexSearchPluginOptions,
): Promise<void> => {
  await prepareSortStrategy(app, TEMP_DIR, options.sortStrategy ?? 'max')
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
 * Remove the index ids that are registered for a path.
 *
 * The path itself is kept in the path store: the page is registered there by
 * `generatePageIndex` when it is indexed again, so only the entry of a page
 * that is gone for good has to be deleted, see `removePathIndex`.
 *
 * 移除某个路径下登记的索引 id。
 *
 * 路径本身会保留在路径存储中：页面被重新索引时会由 `generatePageIndex` 登记它，因此只有彻底消失的页面才需要删除其条目，见
 * `removePathIndex`。
 *
 * @param searchIndexStore - Index store / 索引存储
 * @param indexesByPage - Map of the index ids of each page / 每个页面的索引 id 的映射
 * @param path - Path the documents were indexed under / 文档被索引时所用的路径
 * @param pathLocale - Locale the documents were indexed in / 文档被索引时所用的语言环境
 * @returns Path of the locale to rewrite / 需要重写的语言环境的路径
 */
const removeDocuments = (
  searchIndexStore: SearchIndexStore,
  indexesByPage: Map<string, string[]>,
  path: string,
  pathLocale: string,
): string => {
  const localeSearchIndex = searchIndexStore[pathLocale]

  for (const id of indexesByPage.get(path) ?? []) localeSearchIndex?.remove(id)

  indexesByPage.delete(path)

  return pathLocale
}

/**
 * Remove the documents of a page that was indexed under a path, and forget the
 * path itself.
 *
 * VuePress identifies pages by their file path, so a page whose path changed
 * keeps its documents under its previous path. The caller passes the path and
 * the locale the documents were indexed in, which are not necessarily the ones
 * of the new page.
 *
 * The path store is cleaned up as well, because a page whose locale has no
 * index (all of its pages are filtered out) is still registered in it.
 *
 * 移除以某个路径被索引的页面的文档，并一并忘记该路径。
 *
 * VuePress 以文件路径来标识页面，因此路径发生变化的页面会以旧路径保留其文档。调用方传入文档被索引时所用的路径与语言环境，它们不一定是新页面的那个。
 *
 * 路径存储也会被清理，因为语言环境没有索引（其所有页面都被过滤掉）的页面仍会被登记在其中。
 *
 * @param searchIndexStore - Index store / 索引存储
 * @param indexesByPage - Map of the index ids of each page / 每个页面的索引 id 的映射
 * @param store - Path store / 路径存储
 * @param path - Path the documents were indexed under / 文档被索引时所用的路径
 * @param pathLocale - Locale the documents were indexed in / 文档被索引时所用的语言环境
 * @returns Path of the locale to rewrite / 需要重写的语言环境的路径
 */
const removePathIndex = (
  searchIndexStore: SearchIndexStore,
  indexesByPage: Map<string, string[]>,
  store: PathStore,
  path: string,
  pathLocale: string,
): string => {
  const locale = removeDocuments(
    searchIndexStore,
    indexesByPage,
    path,
    pathLocale,
  )

  store.deletePath(path)

  return locale
}

/**
 * Evict the changed locales that no longer contain any indexed document.
 *
 * The removal helpers delete the page entries before the new revision is
 * indexed, so this has to run only after all removals and additions are done:
 * otherwise a locale whose only page moved to another path in the same locale
 * would be evicted before the new documents are added.
 *
 * 移除那些不再包含任何已索引文档的已变化语言环境。
 *
 * 移除辅助函数会在新版本被索引前删除页面条目，因此必须在所有移除与新增都完成后再执行：否则，唯一页面移动到同一语言环境内的另一路径时，该语言环境会在新文档添加前就被移除。
 *
 * @param searchIndexStore - Index store 索引存储
 * @param indexesByPage - Map of the index ids of each page 每个页面的索引 id 的映射
 * @param localePaths - Paths of the changed locales 发生变化的语言环境的路径
 */
const removeEmptyLocales = (
  searchIndexStore: SearchIndexStore,
  indexesByPage: Map<string, string[]>,
  localePaths: Iterable<string>,
): void => {
  for (const localePath of new Set(localePaths)) {
    const index = searchIndexStore[localePath]

    if (!index) continue

    const hasDocuments = [...indexesByPage.values()].some((ids) =>
      ids.some((id) => index.contain(id)),
    )

    if (!hasDocuments) Reflect.deleteProperty(searchIndexStore, localePath)
  }
}

/**
 * Update the search index of a single page in dev mode.
 *
 * The index ids of a page are tracked in `indexesByPage`, so that its stale
 * documents can be removed before the new ones are added.
 *
 * A page whose path changed has to be removed by the path and the locale it was
 * indexed under, which are the ones of the old page: both are derived from the
 * file path, so they can not be guessed from the new page. A page whose path is
 * unchanged keeps its path in the store, since the new ids are registered under
 * it.
 *
 * 在开发模式下更新单个页面的搜索索引。
 *
 * 页面的索引 id 会被记录在 `indexesByPage` 中，从而可以在添加新文档之前移除其过期文档。
 *
 * 路径发生变化的页面必须以它被索引时所用的路径与语言环境来移除，也就是旧页面的那两个：两者都由文件路径推导而来，无法从新页面推断。路径未变化的页面会保留其在路径存储中的条目，因为新的索引
 * id 正登记在该路径下。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Plugin options / 插件选项
 * @param context - Dev context / 开发环境上下文
 * @param newPage - The page to update / 需要更新的页面
 * @param oldPage - The page before the update, provided when it existed /
 *   更新前的页面，存在时提供
 */
const updateSearchIndexInternal = async (
  app: App,
  options: FlexSearchPluginOptions,
  { searchIndexStore, store, indexesByPage }: DevContext,
  newPage: IndexablePage,
  oldPage?: IndexablePage,
): Promise<void> => {
  // A page that is filtered out or disables search must not be indexed, and the
  // documents left from when it was indexable have to be removed
  if (!isPageIndexable(newPage, options.filter)) {
    const changedLocales = new Set<string>()

    if (oldPage) {
      changedLocales.add(
        removePathIndex(
          searchIndexStore,
          indexesByPage,
          store,
          oldPage.path,
          oldPage.pathLocale,
        ),
      )
    }

    changedLocales.add(
      removePathIndex(
        searchIndexStore,
        indexesByPage,
        store,
        newPage.path,
        newPage.pathLocale,
      ),
    )

    removeEmptyLocales(searchIndexStore, indexesByPage, changedLocales)

    await writeDevSearchFiles(
      app,
      prepareOptions,
      searchIndexStore,
      store,
      changedLocales,
    )
    return
  }

  const pageIndexes = generatePageIndex(newPage, store, options)
  const { pathLocale } = newPage

  // Lazily create the locale index when a page moves to a new locale
  const localeSearchIndex =
    searchIndexStore[pathLocale] ?? createLocaleIndex(app, options, pathLocale)

  searchIndexStore[pathLocale] = localeSearchIndex

  const changedLocales = new Set<string>([pathLocale])

  // A page whose path changed keeps its documents under its previous path,
  // which can belong to another locale. A page whose path is unchanged only
  // has its previous documents removed: the path was just registered by
  // `generatePageIndex`, and removing it would leave the new ids unresolvable
  // on the client.
  if (oldPage) {
    changedLocales.add(
      oldPage.path === newPage.path
        ? removeDocuments(
            searchIndexStore,
            indexesByPage,
            oldPage.path,
            oldPage.pathLocale,
          )
        : removePathIndex(
            searchIndexStore,
            indexesByPage,
            store,
            oldPage.path,
            oldPage.pathLocale,
          ),
    )
  }

  removeDocuments(searchIndexStore, indexesByPage, newPage.path, pathLocale)

  indexesByPage.set(
    newPage.path,
    pageIndexes.map(({ id }) => id),
  )

  // The index items are spread into fresh documents, so that FlexSearch does
  // not keep a reference to the objects of the page index
  for (const item of pageIndexes) localeSearchIndex.add({ ...item })

  removeEmptyLocales(searchIndexStore, indexesByPage, changedLocales)

  await writeDevSearchFiles(
    app,
    prepareOptions,
    searchIndexStore,
    store,
    changedLocales,
  )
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
  page: IndexablePage,
): Promise<void> => {
  const locale = removePathIndex(
    searchIndexStore,
    indexesByPage,
    store,
    page.path,
    page.pathLocale,
  )

  removeEmptyLocales(searchIndexStore, indexesByPage, [locale])

  await writeDevSearchFiles(app, prepareOptions, searchIndexStore, store, [
    locale,
  ])
}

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
 * @param newPage - The page to update 需要更新的页面
 * @param oldPage - The page before the update, provided when it existed
 *   更新前的页面，存在时提供
 * @returns A promise that resolves when the update completes / 更新完成时兑现的 Promise
 */
export const updateSearchIndex = (
  app: App,
  options: FlexSearchPluginOptions,
  context: DevContext,
  newPage: IndexablePage,
  oldPage?: IndexablePage,
): Promise<void> =>
  runDevSearchUpdate(context.store, () =>
    updateSearchIndexInternal(app, options, context, newPage, oldPage),
  )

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
  page: IndexablePage,
): Promise<void> =>
  runDevSearchUpdate(context.store, () =>
    removeSearchIndexInternal(app, context, page),
  )
