import { entries, keys } from '@vuepress/helper'
import type { App } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import type { SearchIndexStore } from '../shared/index.js'
import type { PathStore } from './pathStore.js'
import { getLocaleChunkName } from './utils.js'

/** Options for preparing the temp files of a search index. 准备搜索索引临时文件的选项。 */
export interface PrepareIndexOptions<TIndex> {
  /**
   * Name of the temp directory of the plugin
   *
   * 插件的临时目录名称
   */
  tempDir: string

  /**
   * Encode an index into a string that the client can decode
   *
   * 将索引编码为客户端可以解码的字符串
   *
   * @param index - Live index / 实时的索引
   * @returns Encoded index / 编码后的索引
   */
  encode: (index: TIndex) => string
}

/**
 * Write the path store of the plugin into a temp file.
 *
 * The path store maps the numeric page id used by the index to the real page
 * path, so that the client can link search results back to their pages.
 *
 * 将插件的路径存储写入临时文件。
 *
 * 路径存储将索引使用的数字页面 id 映射到真实的页面路径，以便客户端能把搜索结果链接回对应页面。
 *
 * @example
 *   import { PathStore, prepareStore } from '@vuepress/search-helper'
 *
 *   await prepareStore(app, 'search', new PathStore())
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param tempDir - Name of the temp directory / 临时目录名称
 * @param store - Path store / 路径存储
 */
export const prepareStore = async (
  app: App,
  tempDir: string,
  store: PathStore,
): Promise<void> => {
  await fs.outputFile(
    app.dir.temp(`${tempDir}/store.js`),
    `\
export const store = ${store.toJSON()}
`,
  )
}

/**
 * Write a locale index into its own temp chunk.
 *
 * 将语言环境索引写入其独立的临时分块。
 *
 * @example
 *   import { writeLocaleIndex } from '@vuepress/search-helper'
 *
 *   await writeLocaleIndex(
 *     app,
 *     { tempDir: 'search', encode: (index) => JSON.stringify(index) },
 *     '/',
 *     index,
 *   )
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Prepare options / 准备选项
 * @param locale - Path of the locale / 语言环境的路径
 * @param index - Index of the locale / 该语言环境的索引
 */
export const writeLocaleIndex = async <TIndex>(
  app: App,
  { tempDir, encode }: PrepareIndexOptions<TIndex>,
  locale: string,
  index: TIndex,
): Promise<void> => {
  await fs.outputFile(
    app.dir.temp(`${tempDir}/${getLocaleChunkName(locale)}.js`),
    `export default ${JSON.stringify(encode(index))}`,
  )
}

// A new version is written on every rewrite so that bundlers see a changed
// static dependency and propagate the update to the self-accepting dev client
// config. Dynamic imports of the locale chunks alone are not enough for every
// bundler (notably Rspack) to invalidate it.
let localeRegistryVersion = 0

/**
 * Write the registry that lazily imports the temp chunk of each locale.
 *
 * The registry also carries a version that changes on every write, so that the
 * dev client config depending on it is refreshed after index updates.
 *
 * 写入懒加载各语言环境临时分块的注册表。
 *
 * 注册表还带有一个每次写入都会变化的版本号，使依赖它的开发客户端配置在索引更新后刷新。
 *
 * @example
 *   import { writeLocaleRegistry } from '@vuepress/search-helper'
 *
 *   await writeLocaleRegistry(app, 'search', ['/', '/zh/'])
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param tempDir - Name of the temp directory / 临时目录名称
 * @param locales - Paths of the locales / 语言环境的路径
 */
export const writeLocaleRegistry = async (
  app: App,
  tempDir: string,
  locales: string[],
): Promise<void> => {
  localeRegistryVersion += 1

  await fs.outputFile(
    app.dir.temp(`${tempDir}/index.js`),
    `export const version = ${JSON.stringify(
      `${Date.now().toString(36)}-${localeRegistryVersion}`,
    )}
export default {${locales
      .map(
        (locale) =>
          `${JSON.stringify(locale)}: () => import('./${getLocaleChunkName(
            locale,
          )}.js')`,
      )
      .join(',')}}`,
  )
}

/**
 * Write the search indexes of every locale as temp chunks.
 *
 * 将所有语言环境的搜索索引写入临时分块。
 *
 * @example
 *   import { prepareSearchIndex } from '@vuepress/search-helper'
 *
 *   await prepareSearchIndex(
 *     app,
 *     { tempDir: 'search', encode },
 *     searchIndexStore,
 *   )
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Prepare options / 准备选项
 * @param searchIndexStore - Index store / 索引存储
 */
export const prepareSearchIndex = async <TIndex>(
  app: App,
  options: PrepareIndexOptions<TIndex>,
  searchIndexStore: SearchIndexStore<TIndex>,
): Promise<void> => {
  await Promise.all(
    entries(searchIndexStore).map(([locale, index]) =>
      writeLocaleIndex(app, options, locale, index),
    ),
  )

  await writeLocaleRegistry(app, options.tempDir, keys(searchIndexStore))
}

/**
 * Rewrite the dev temp files of the locales whose index changed.
 *
 * The path store and the registry are rewritten as well. A changed locale that
 * is no longer in the index store has its chunk removed, and is left out of the
 * registry, so that an emptied locale does not leave a ghost index behind.
 *
 * 重写索引发生变化的语言环境的开发临时文件。
 *
 * 路径存储与注册表也会被重写。发生变化但已不在索引存储中的语言环境会移除其分块，并且不会出现在注册表中，因此被清空的语言环境不会留下幽灵索引。
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param options - Prepare options / 准备选项
 * @param searchIndexStore - Index store / 索引存储
 * @param store - Path store / 路径存储
 * @param localePaths - Paths of the locales whose index changed or was removed
 *   / 索引发生变化或被移除的语言环境的路径
 */
export const writeDevSearchFiles = async <TIndex>(
  app: App,
  options: PrepareIndexOptions<TIndex>,
  searchIndexStore: SearchIndexStore<TIndex>,
  store: PathStore,
  localePaths: Iterable<string>,
): Promise<void> => {
  const locales = new Set(localePaths)
  const removedLocales = [...locales].filter(
    (locale) => !searchIndexStore[locale],
  )

  if (removedLocales.length > 0) {
    await Promise.all(
      removedLocales.map((locale) =>
        fs.remove(
          app.dir.temp(`${options.tempDir}/${getLocaleChunkName(locale)}.js`),
        ),
      ),
    )
  }

  const writes = [...locales].flatMap((locale) => {
    const index = searchIndexStore[locale]

    return index ? [writeLocaleIndex(app, options, locale, index)] : []
  })

  await Promise.all([
    ...writes,
    writeLocaleRegistry(app, options.tempDir, Object.keys(searchIndexStore)),
    prepareStore(app, options.tempDir, store),
  ])
}

/**
 * Write the worker options into a temp file.
 *
 * 将工作线程选项写入临时文件。
 *
 * @example
 *   import { prepareWorkerOptions } from '@vuepress/search-helper'
 *
 *   await prepareWorkerOptions(app, 'search', 'max', { '/': 'en-US' })
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param tempDir - Name of the temp directory / 临时目录名称
 * @param sortStrategy - Sort strategy of the results / 结果的排序策略
 * @param languages - Language of each locale path, used by the worker to
 *   tokenize the queries like the index, defaults to an empty object /
 *   各语言环境路径的语言，供工作线程像索引一样对查询分词，默认为空对象
 */
export const prepareWorkerOptions = async (
  app: App,
  tempDir: string,
  sortStrategy: string,
  languages: Record<string, string> = {},
): Promise<void> => {
  await app.writeTemp(
    `${tempDir}/worker-options.js`,
    `\
export const sortStrategy = "${sortStrategy}"
export const languages = ${JSON.stringify(languages)}
`,
  )
}
