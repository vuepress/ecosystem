/**
 * Code highlight is a relatively time-consuming operation, especially in
 * `shiki` where enabling numerous transformers can significantly impact
 * performance. This effect is particularly noticeable with tools like
 * `twoslash`, which require type compilation and may lead to individual code
 * blocks taking over 500ms to process.
 *
 * When there are multiple code blocks, focusing only on modifying parts of the
 * code blocks while still compiling all code blocks entirely can lead to
 * unnecessary overhead. Therefore, using the LRU cache algorithm can help by
 * storing unchanged code blocks' highlighted results and only processing the
 * parts that have been modified.
 */
import { LRUCache } from 'lru-cache'
import type { App } from 'vuepress'
import type { Markdown } from 'vuepress/markdown'
import { hash } from 'vuepress/utils'

/*
 * A single page can contain hundreds of code blocks. A small cap thrashes on a
 * long page, where every render evicts entries that the same render then asks
 * for again; each entry is only the highlighted HTML of one block.
 */
const cache = new LRUCache<string, string>({ max: 1000 })

/*
 * Build the cache key of a highlight call.
 *
 * The arguments are serialized as a structure instead of being concatenated, so
 * arguments with a different boundary never share a key. Object keys are sorted
 * at every depth, so the same attributes written in a different order hit the
 * same entry, while arrays keep their order. Values that JSON cannot tell apart
 * share a key, as they do wherever JSON is used as a key.
 *
 * A value that JSON cannot serialize, a `BigInt` or a circular reference for
 * example, returns `null`: the caller highlights it on every call instead of
 * failing the rendering.
 */
const createCacheKey = (args: unknown[]): string | null => {
  try {
    return hash(
      JSON.stringify(args, (_, value: unknown) =>
        value && typeof value === 'object' && !Array.isArray(value)
          ? Object.fromEntries(
              Object.entries(value).sort(([a], [b]) =>
                a < b ? -1 : a > b ? 1 : 0,
              ),
            )
          : value,
      ) ?? '',
    )
  } catch {
    return null
  }
}

export const highlightCache = (md: Markdown, app: App): void => {
  /**
   * Cache is only needed in development mode to enhance the development
   * experience.
   */
  if (!app.env.isDev) return

  const { highlight } = md.options

  md.options.highlight = (...args): string => {
    const key = createCacheKey(args)
    const cached = key == null ? undefined : cache.get(key)

    // An empty string is a valid highlight result, only `undefined` is a miss.
    if (cached !== undefined) return cached

    const content = highlight?.(...args) ?? ''

    // An unserializable argument has no key, so its result is not cached.
    if (key != null) cache.set(key, content)

    return content
  }
}
