/**
 * When various features are added to markdown, the compilation speed of a
 * single markdown file will become slower, especially when there are many pages
 * in the project, causing the startup of the vuepress development service to
 * become very slow and time-consuming. This plugin will cache the `markdown
 * render` result during the initial compilation process. During subsequent
 * compilations, if the content has not been modified, compilation will be
 * skipped directly, thus speeding up the second startup of vuepress.
 */
import type { App } from 'vuepress'
import type { Markdown, MarkdownEnv } from 'vuepress/markdown'
import { fs, hash } from 'vuepress/utils'

import {
  checkIOSpeed,
  flushWrites,
  readJson,
  readJSONSync,
  writeJSON,
} from './utils.js'

export interface CacheData {
  content: string
  env: MarkdownEnv
}

/**
 * Control the cache written by a render cache.
 *
 * 控制渲染缓存写入的控制器。
 */
export interface RenderCacheController {
  /**
   * Remove the entries of the pages that no longer exist.
   *
   * 删除已不存在页面的条目。
   *
   * @param filepaths - Relative file paths of the existing pages / 现存页面的相对文件路径
   * @returns A promise resolved when the cache is updated / 缓存更新完成时 resolve 的
   *   Promise
   */
  prune: (filepaths: Iterable<string>) => Promise<void>

  /**
   * Cancel the debounced write and wait for every pending write.
   *
   * 取消防抖写入并等待所有挂起写入完成。
   *
   * @returns A promise resolved when the pending writes are settled / 挂起写入结束后
   *   resolve 的 Promise
   */
  flush: () => Promise<void>
}

// { [filepath]: CacheDta }
export type Cache = Record<string, CacheData>

// { [filepath]: hash }
export type Metadata = Record<string, string>

let hasWarnedWrite = false

/*
 * Writing the cache is best effort: a page whose env cannot be serialized, a
 * `BigInt` in the frontmatter for example, must neither fail the build nor
 * leave an unhandled rejection behind, it is simply not cached.
 */
const warnWriteError = (err: unknown): void => {
  if (hasWarnedWrite) return

  hasWarnedWrite = true
  // oxlint-disable-next-line no-console
  console.warn(
    `[@vuepress/plugin-cache] Failed to write the render cache, the page is not cached: ${
      err instanceof Error ? err.message : String(err)
    }`,
  )
}

const writeCacheFile = (
  filepath: string,
  data: unknown,
  onWritten?: () => void,
): Promise<void> => {
  try {
    return writeJSON(filepath, data).then(onWritten).catch(warnWriteError)
  } catch (err) {
    warnWriteError(err)
    return Promise.resolve()
  }
}

const CACHE_DIR = 'markdown/rendered'
const META_FILE = '_metadata.json'
const CACHE_FILE = '_cache.json'

/**
 * Version of the cache key format. Bump it to invalidate every cache written by
 * an older version of the plugin.
 */
const CACHE_FORMAT_VERSION = 3

/**
 * Env fields that are resolved from the current build rather than from the
 * render result, they must not be overwritten by a cached env.
 */
const PRESERVED_KEYS = new Set(['base', 'filePath', 'filePathRelative'])

/*
 * Keep the entries whose key is in `keys`, the cache records are rebuilt
 * instead of deleting the stale keys one by one.
 */
const filterRecord = <T>(
  record: Record<string, T>,
  keys: Set<string>,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([key]) => keys.has(key)))

/*
 * Serialize a value that JSON cannot represent, so that it still takes part in
 * the key instead of throwing or being dropped:
 *
 * - a function is serialized by its source, so that a changed function body
 *   invalidates the cache, while a function created again with the same body
 *   does not;
 * - a `BigInt` is written as its decimal digits;
 * - a circular reference is cut at the first repeat.
 */
const createKeyReplacer = (): ((key: string, value: unknown) => unknown) => {
  const seen = new WeakSet<object>()

  return (_key: string, value: unknown): unknown => {
    if (typeof value === 'function') return String(value)
    if (typeof value === 'bigint') return `${value}n`

    if (value && typeof value === 'object') {
      if (seen.has(value)) return '[Circular]'

      seen.add(value)
    }

    return value
  }
}

let hasWarnedMarkdownOptions = false
let hasWarnedCacheKey = false

/*
 * Fingerprint the markdown options. A failure only degrades the key (the
 * options are excluded) instead of interrupting the build.
 */
const stringifyMarkdownOptions = (app: App): string => {
  try {
    return JSON.stringify(app.options.markdown, createKeyReplacer()) ?? ''
  } catch (err) {
    if (!hasWarnedMarkdownOptions) {
      hasWarnedMarkdownOptions = true
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-cache] Failed to serialize the markdown options, they are excluded from the cache key: ${
          err instanceof Error ? err.message : String(err)
        }`,
      )
    }

    return ''
  }
}

let hasWarnedConfigFingerprint = false

/*
 * Fingerprint the configuration shared by every page: the site base, the build
 * mode, the markdown options and the markdown plugins. The built-in plugins
 * resolve their markdown options in their factory, before `extendsMarkdown`,
 * and none of these values changes while the pages are rendered, so the
 * fingerprint is computed once per cache instead of on every render.
 *
 * A configuration that cannot be serialized disables the cache, because a key
 * that silently ignores part of it would let a hit survive every later change
 * of that part.
 */
const getConfigFingerprint = (app: App): string | null => {
  try {
    return hash(
      JSON.stringify(
        [
          CACHE_FORMAT_VERSION,
          app.options.base,
          app.env.isDev,
          app.env.isBuild,
          stringifyMarkdownOptions(app),
          // The order of the plugins decides the order the markdown rules are
          // registered in, so it takes part in the fingerprint as it is. The
          // names are kept as an array, joining them would let `['a,b', 'c']`
          // and `['a', 'b,c']` produce the same fingerprint.
          app.pluginApi.plugins.map(({ name }) => name),
        ],
        createKeyReplacer(),
      ),
    )
  } catch (err) {
    if (!hasWarnedConfigFingerprint) {
      hasWarnedConfigFingerprint = true
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-cache] Failed to fingerprint the app configuration, the render cache is disabled: ${
          err instanceof Error ? err.message : String(err)
        }`,
      )
    }

    return null
  }
}

/*
 * Resolve the fingerprint on the first render and keep it: the configuration
 * no longer changes by then, and the lazy read also covers a plugin that is
 * registered after this one and changes the options in `extendsMarkdown`.
 */
const createConfigFingerprintResolver = (app: App): (() => string | null) => {
  let fingerprint: string | null | undefined

  return (): string | null => {
    if (fingerprint === undefined) fingerprint = getConfigFingerprint(app)

    return fingerprint
  }
}

/*
 * The render result depends on more than the file content: the page
 * frontmatter and the app configuration take part in it. The key combines the
 * shared configuration fingerprint with the page specific values.
 */
const getCacheKey = (
  input: string,
  env: MarkdownEnv,
  configFingerprint: string | null,
): string | null => {
  // the configuration has already been reported when it cannot be fingerprinted
  if (configFingerprint == null) return null

  try {
    return hash(
      JSON.stringify(
        [configFingerprint, hash(input), env.frontmatter ?? {}],
        createKeyReplacer(),
      ),
    )
  } catch (err) {
    // A value that even the replacer cannot serialize must not break the
    // rendering. Such a page is rendered on every run instead of being cached
    // with a key that ignores part of its configuration, because a cache hit
    // would then survive every later change of that configuration.
    if (!hasWarnedCacheKey) {
      hasWarnedCacheKey = true
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-cache] Failed to build the cache key of a page, it is not cached: ${
          err instanceof Error ? err.message : String(err)
        }`,
      )
    }

    return null
  }
}

/*
 * Restore the derived fields of a cached render, such as `headers`, `links`,
 * `title` and the fields stashed by plugins, without touching the fields that
 * are resolved from the current build.
 *
 * The frontmatter is merged instead of preserved, because the frontmatter of
 * the markdown file is only produced during `render()` (the frontmatter plugin
 * assigns `env.frontmatter = { ...env.frontmatter, ...data }`), and the render
 * is skipped on a hit. Without the cached part, the file frontmatter (and the
 * fields stashed by plugins) would be lost, breaking title, permalink, lang and
 * head of the page.
 *
 * The cached frontmatter wins over the current page frontmatter because that is
 * what a cold render produces: the file frontmatter is spread last, so it
 * overrides the matching keys of `options.frontmatter`. Applying the current
 * page frontmatter last would make a hit differ from a cold render whenever a
 * page sets a key in both places. Stale values cannot leak either way, because
 * the page frontmatter takes part in the cache key, so a changed value leads to
 * a miss instead of a hit.
 *
 * The restored containers are copies, so that a plugin appending to them (for
 * example to `importedFiles`) cannot mutate the entry kept in the memory cache
 * and grow it across the hits.
 */
const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value != null &&
  Object.getPrototypeOf(value) === Object.prototype

/*
 * A cached container must not be shared with the page, otherwise a plugin
 * appending to it after the render would mutate the cache entry and the
 * appended value would show up again on every hit. `structuredClone` copies the
 * nested containers of a JSON-like value, the plain copies below are only the
 * fallback for a value it rejects (a function, for example).
 */
const cloneCachedValue = (value: unknown): unknown => {
  try {
    return structuredClone(value)
  } catch {
    if (Array.isArray(value)) return [...(value as unknown[])]

    if (isPlainObject(value)) return { ...value }

    return value
  }
}

/*
 * The env cannot be stored as it is: `page.headers`, `page.deps`,
 * `page.links`, `page.sfcBlocks` and `page.frontmatter` are the containers of
 * the env, and plugins keep appending to them after the render, for example
 * `page.frontmatter.head` in plugin-feed and plugin-seo. Those appends belong
 * to the page rather than to the render result, so every container is
 * snapshotted right after the render: the memory cache would otherwise replay
 * the appends on every hit, and the asynchronous filesystem write would bake
 * them into the cache file.
 */
const snapshotEnv = (env: MarkdownEnv): MarkdownEnv =>
  Object.fromEntries(
    Object.entries(env).map(([name, value]) => [name, cloneCachedValue(value)]),
  ) as MarkdownEnv

export const restoreCachedEnv = (
  env: MarkdownEnv,
  cachedEnv: MarkdownEnv,
): void => {
  const target = env as Record<string, unknown>
  const cached = cachedEnv as Record<string, unknown> | null | undefined

  // A cache file can be edited by hand or written by another tool, in that case
  // there is nothing to restore and the page is simply rendered.
  if (!cached) return

  for (const [key, value] of Object.entries(cached)) {
    if (key === 'frontmatter') {
      target.frontmatter = {
        ...(target.frontmatter as Record<string, unknown> | undefined),
        ...(value as Record<string, unknown>),
      }
    } else if (!PRESERVED_KEYS.has(key)) {
      target[key] = cloneCachedValue(value)
    }
  }
}

export const renderCacheWithMemory = async (
  md: Markdown,
  app: App,
): Promise<RenderCacheController | null> => {
  const cacheDir = app.dir.cache(CACHE_DIR)

  if (app.env.isBuild && !(await fs.pathExists(cacheDir))) return null

  const resolveConfigFingerprint = createConfigFingerprintResolver(app)

  const metaFilepath = `${cacheDir}/${META_FILE}`
  const cacheFilepath = `${cacheDir}/${CACHE_FILE}`

  await fs.ensureDir(cacheDir)

  let [metadata, cache] = await Promise.all([
    readJson<Metadata>(metaFilepath),
    readJson<Cache>(cacheFilepath),
  ]).then(
    ([metadataStore, cacheStore]) =>
      [metadataStore ?? {}, cacheStore ?? {}] as const,
  )

  let timer: ReturnType<typeof setTimeout> | null = null

  const write = (): void => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }

    void writeCacheFile(metaFilepath, metadata)
    void writeCacheFile(cacheFilepath, cache)
  }

  const update = (): void => {
    if (timer) clearTimeout(timer)

    timer = setTimeout(write, 200)
  }

  const prune = async (filepaths: Iterable<string>): Promise<void> => {
    const existing = new Set(filepaths)
    const nextMetadata = filterRecord(metadata, existing)
    const nextCache = filterRecord(cache, existing)

    if (
      Object.keys(nextMetadata).length === Object.keys(metadata).length &&
      Object.keys(nextCache).length === Object.keys(cache).length
    )
      return

    metadata = nextMetadata
    cache = nextCache

    write()
    await flushWrites([metaFilepath, cacheFilepath])
  }

  const flush = async (): Promise<void> => {
    if (timer) write()

    await flushWrites([metaFilepath, cacheFilepath])
  }

  const rawRender = md.render.bind(md)

  md.render = (input, env: MarkdownEnv = {}): string => {
    const filepath = env.filePathRelative

    if (!filepath) return rawRender(input, env)

    const key = getCacheKey(input, env, resolveConfigFingerprint())

    if (!key) return rawRender(input, env)

    if (metadata[filepath] === key && filepath in cache) {
      const cached = cache[filepath]
      restoreCachedEnv(env, cached.env)
      return cached.content
    }

    const content = rawRender(input, env)

    const snapshot = snapshotEnv(env)

    metadata[filepath] = key
    cache[filepath] = { content, env: snapshot }

    update()

    return content
  }

  return { flush, prune }
}

/*
 * Read the cache entry of a page. A missing or unreadable file clears the
 * recorded key, so that the page is rendered again instead of being treated as
 * a hit that restores nothing.
 */
const readCacheEntry = (
  cacheDir: string,
  filepath: string,
  key: string,
  metadata: Metadata,
): CacheData | null => {
  if (metadata[filepath] !== key) return null

  const cached = readJSONSync<CacheData>(`${cacheDir}/${hash(filepath)}`)

  if (!cached) metadata[filepath] = ''

  return cached
}

export const renderCacheWithFilesystem = async (
  md: Markdown,
  app: App,
): Promise<RenderCacheController | null> => {
  if (app.env.isBuild && !fs.existsSync(app.dir.cache(CACHE_DIR))) return null

  const resolveConfigFingerprint = createConfigFingerprintResolver(app)

  const cacheDir = app.dir.cache(CACHE_DIR)

  await fs.ensureDir(cacheDir)

  const speed = checkIOSpeed(cacheDir)

  const metaFilepath = `${cacheDir}/${META_FILE}`

  let metadata = (await readJson<Metadata>(metaFilepath)) ?? {}

  let timer: ReturnType<typeof setTimeout> | null = null

  /*
   * A page cache file is written asynchronously, and its key is recorded in
   * the metadata once the write is done. Track those writes so that the build
   * can wait for them instead of leaving half of the cache behind.
   */
  const pendingWrites = new Set<Promise<void>>()

  const track = (write: Promise<void>): void => {
    pendingWrites.add(write)

    const settle = (): void => {
      pendingWrites.delete(write)
    }

    void write.then(settle).catch(settle)
  }

  const waitForPendingWrites = async (): Promise<void> => {
    // A settled write can schedule another one (the metadata update), so wait
    // until nothing is pending anymore.
    const pending = [...pendingWrites]

    if (pending.length === 0) return

    await Promise.allSettled(pending)
    await waitForPendingWrites()
  }

  const writeMetadata = (): void => {
    if (timer) clearTimeout(timer)

    timer = null

    void writeCacheFile(metaFilepath, metadata)
  }

  const updateMetadata = (): void => {
    if (timer) clearTimeout(timer)

    timer = setTimeout(writeMetadata, 200)
  }

  const prune = async (filepaths: Iterable<string>): Promise<void> => {
    const existing = new Set(filepaths)
    const stale = Object.keys(metadata).filter(
      (filepath) => !existing.has(filepath),
    )

    if (stale.length === 0) return

    // A pending write would record its key again once it is done, wait for it
    // before removing the entries.
    await waitForPendingWrites()

    const removed = await Promise.all(
      stale.map(async (filepath) => {
        try {
          await fs.remove(`${cacheDir}/${hash(filepath)}`)
          return filepath
        } catch {
          // Keep the entry so that the cleanup is retried on the next run.
          return null
        }
      }),
    )
    const removedFilepaths = new Set(
      removed.filter((filepath): filepath is string => filepath != null),
    )

    if (removedFilepaths.size === 0) return

    metadata = Object.fromEntries(
      Object.entries(metadata).filter(
        ([filepath]) => !removedFilepaths.has(filepath),
      ),
    )

    writeMetadata()
    await flushWrites([metaFilepath])
  }

  const flush = async (): Promise<void> => {
    await waitForPendingWrites()

    if (timer) writeMetadata()

    await flushWrites([metaFilepath])
  }

  const rawRender = md.render.bind(md)

  md.render = (input, env: MarkdownEnv = {}): string => {
    const filepath = env.filePathRelative

    if (!filepath) return rawRender(input, env)

    const key = getCacheKey(input, env, resolveConfigFingerprint())

    if (!key) return rawRender(input, env)

    const filename = hash(filepath)

    const cached = readCacheEntry(cacheDir, filepath, key, metadata)

    if (cached) {
      restoreCachedEnv(env, cached.env)
      return cached.content
    }

    const start = performance.now()
    const content = rawRender(input, env)

    /**
     * High-frequency I/O is also a time-consuming operation, therefore, for
     * render operations with low overhead, caching is not performed.
     */
    if (performance.now() - start > speed) {
      // The write is asynchronous, snapshot the env before the render returns
      // so that the appends of the page are not baked into the cache file.
      const snapshot = snapshotEnv(env)

      /*
       * The key is only recorded once the page is written, so that a page whose
       * env cannot be serialized is rendered again instead of pointing at a
       * file that does not exist.
       */
      track(
        writeCacheFile(
          `${cacheDir}/${filename}`,
          { content, env: snapshot },
          () => {
            metadata[filepath] = key
            updateMetadata()
          },
        ),
      )
    }
    return content
  }

  return { flush, prune }
}
