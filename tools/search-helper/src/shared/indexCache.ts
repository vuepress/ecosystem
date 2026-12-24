/**
 * Loader of an encoded locale index chunk.
 *
 * 已编码的语言环境索引分块加载器。
 */
export type SearchIndexChunkLoader = () => Promise<{ default: string }>

interface SearchIndexCacheEntry<TIndex> {
  loader: SearchIndexChunkLoader
  encoded?: string
  index?: TIndex
  hasIndex: boolean
  pending?: Promise<TIndex>
}

/**
 * Cache of decoded search indexes used by dev workers.
 *
 * 供开发模式工作线程使用的已解码搜索索引缓存。
 */
export interface SearchIndexCache<TIndex> {
  /**
   * Get the decoded index of a locale, loading and decoding it only when
   * needed.
   *
   * The loader and decoder of a locale run once, and later requests reuse the
   * decoded index. When the loader changes, its encoded data is compared with
   * the cached one: unchanged data reuses the index, while changed data is
   * decoded again. A request for a locale without a loader resolves to
   * `undefined` and drops any cached index of that locale.
   *
   * 获取语言环境的已解码索引，仅在需要时加载并解码。
   *
   * 同一语言环境的加载器与解码器只会执行一次，后续请求复用已解码索引。加载器变化时，
   * 会将新的编码数据与缓存比较：数据未变化则复用索引，数据变化则重新解码。 请求没有加载器的语言环境会得到
   * `undefined`，并清除该语言环境的缓存索引。
   *
   * @param locale - Locale of the index / 索引的语言环境
   * @param loader - Loader of the encoded index chunk, or `undefined` when the
   *   locale has no index / 已编码索引分块的加载器，语言环境没有索引时为 `undefined`
   * @param decode - Decoder of the encoded index / 已编码索引的解码器
   * @returns Decoded locale index, or `undefined` when it has none /
   *   已解码的语言环境索引，不存在时为 `undefined`
   */
  get: (
    locale: string,
    loader: SearchIndexChunkLoader | undefined,
    decode: (encoded: string) => TIndex | Promise<TIndex>,
  ) => Promise<TIndex | undefined>
}

/**
 * Create a cache of decoded search indexes for dev workers.
 *
 * Dev workers receive a request for every search and suggestion, so decoding
 * the index on each message is wasteful. The cache also tracks the loader of a
 * locale, allowing a new index to be picked up if the registry changes, and a
 * new worker starts with an empty cache after its module graph is replaced.
 *
 * 为开发模式工作线程创建已解码搜索索引缓存。
 *
 * 开发模式工作线程会为每次搜索和建议收到请求，因此每条消息都解码索引会造成浪费。
 * 缓存还会跟踪语言环境的加载器，使注册表变化时能够加载新索引；而模块图被替换后的新工作线程会从空缓存开始。
 *
 * @returns Search index cache / 搜索索引缓存
 */
export const createSearchIndexCache = <TIndex>(): SearchIndexCache<TIndex> => {
  const entries = new Map<string, SearchIndexCacheEntry<TIndex>>()

  return {
    get: async (locale, loader, decode): Promise<TIndex | undefined> => {
      if (!loader) {
        entries.delete(locale)

        return undefined
      }

      const previousEntry = entries.get(locale)

      if (previousEntry?.loader === loader) {
        if (previousEntry.pending) return previousEntry.pending
        if (previousEntry.hasIndex) return previousEntry.index
      }

      const entry: SearchIndexCacheEntry<TIndex> = {
        loader,
        hasIndex: false,
      }

      entries.set(locale, entry)

      const pending = (async (): Promise<TIndex> => {
        try {
          const { default: encoded } = await loader()

          if (previousEntry?.hasIndex && previousEntry.encoded === encoded) {
            entry.encoded = encoded
            entry.index = previousEntry.index
            entry.hasIndex = true

            return previousEntry.index as TIndex
          }

          const index = await decode(encoded)

          entry.encoded = encoded
          entry.index = index
          entry.hasIndex = true

          return index
        } catch (err) {
          // Do not cache failures so that a later request can retry
          if (entries.get(locale) === entry) entries.delete(locale)

          throw err
        } finally {
          if (entries.get(locale) === entry) delete entry.pending
        }
      })()

      entry.pending = pending

      return pending
    },
  }
}
