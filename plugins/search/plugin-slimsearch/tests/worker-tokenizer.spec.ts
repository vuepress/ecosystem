import { decodeData } from '@vuepress/helper/shared'
import { PathStore } from '@vuepress/search-helper'
import { createTestApp, stubModule } from '@vuepress/test-utils'
import { loadIndex, search } from 'slimsearch'
import type { IndexObject } from 'slimsearch'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fs } from 'vuepress/utils'

import { getSearchIndexStore } from '../src/node/generateIndex.js'
import { encodeIndex, prepareWorkerOptions } from '../src/node/prepare.js'
import {
  INDEX_FIELD_CONFIG,
  createIndexTokenizer,
  resolveLocaleLanguage,
} from '../src/shared/index.js'
import type {
  IndexItem,
  SearchIndex,
  SearchIndexStore,
  WorkerMessageData,
} from '../src/shared/index.js'

const LOCALE = '/fr/'
const LANGUAGE = 'fr-FR'

// The fixtures only contain English pages, so the test creates a French
// locale page holding a diacritic that the tokenizer folds into ASCII
const createApp = (): ReturnType<typeof createTestApp> =>
  createTestApp({
    locales: { [LOCALE]: { lang: LANGUAGE } },
    files: {
      'fr/index.md': `# Index

A café paragraph, with an accent.`,
    },
  })

let app: Awaited<ReturnType<typeof createApp>>
let searchIndexStore: SearchIndexStore
let encodedIndex: string
let decodedIndex: IndexObject<IndexItem>

// Count the results of a query on a restored index
const countResults = (index: SearchIndex, query: string): number =>
  search(index, query).length

/**
 * Stub the globals of the generated production worker.
 *
 * The placeholders are replaced in the template at build time, so the test
 * provides them through the globals of the Vitest worker, which is exactly
 * where a free identifier resolves at runtime.
 *
 * @param indexes - Encoded index of each locale 各语言环境编码后的索引
 * @param languages - Language of each locale 各语言环境的语言
 * @param posted - Collector of the messages posted by the worker 工作线程回传消息的收集器
 * @returns Handler registered on the `message` event 注册在 `message` 事件上的处理函数
 */
const stubWorkerGlobals = (
  indexes: Record<string, string>,
  languages: Record<string, string>,
  posted: unknown[],
): ((event: { data: WorkerMessageData }) => void) => {
  let handler: ((event: { data: WorkerMessageData }) => void) | undefined

  vi.stubGlobal('__SLIMSEARCH_INDEX__', JSON.stringify(indexes))
  vi.stubGlobal('__SLIMSEARCH_LANGUAGES__', languages)
  vi.stubGlobal('__SLIMSEARCH_SORT_STRATEGY__', 'max')
  vi.stubGlobal('self', {
    addEventListener: (
      _type: string,
      listener: (event: { data: WorkerMessageData }) => void,
    ): void => {
      handler = listener
    },
    postMessage: (message: unknown): void => {
      posted.push(message)
    },
  })

  return (event) => handler?.(event)
}

describe('worker tokenizer', () => {
  // oxlint-disable-next-line vitest/no-hooks
  beforeEach(async () => {
    app = await createApp()

    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()

    searchIndexStore = await getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )
    encodedIndex = encodeIndex(searchIndexStore[LOCALE])
    decodedIndex = JSON.parse(
      decodeData(encodedIndex),
    ) as IndexObject<IndexItem>
  })

  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    app.cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.resetModules()
  })

  it('should build a French locale index', () => {
    expect(Object.keys(searchIndexStore)).toContain(LOCALE)
    // The build-time index folds the diacritics of the content
    expect(countResults(searchIndexStore[LOCALE], 'café')).toBeGreaterThan(0)
  })

  it('should show the defect when the worker restores the index without a tokenizer', () => {
    const legacyIndex = loadIndex<string, IndexItem, IndexItem>(
      decodedIndex,
      INDEX_FIELD_CONFIG,
    )

    // The query side falls back to the default tokenizer of MiniSearch, which
    // keeps the diacritic, so the already folded term is never matched
    expect(countResults(legacyIndex, 'café')).toBe(0)
    expect(countResults(legacyIndex, 'Café')).toBe(0)
    // The ASCII form still matches, because the index term itself is folded
    expect(countResults(legacyIndex, 'cafe')).toBeGreaterThan(0)
  })

  it('should tokenize the queries like the index when the language is known', () => {
    const restored = loadIndex<string, IndexItem, IndexItem>(decodedIndex, {
      ...INDEX_FIELD_CONFIG,
      tokenize: createIndexTokenizer(LANGUAGE),
    })

    expect(countResults(restored, 'café')).toBeGreaterThan(0)
    expect(countResults(restored, 'Café')).toBeGreaterThan(0)
    expect(countResults(restored, 'CAFÉ')).toBeGreaterThan(0)
  })

  it('should fall back to the path language, then to `en`', () => {
    expect(resolveLocaleLanguage(undefined, LOCALE)).toBe('fr')
    expect(resolveLocaleLanguage({}, '/')).toBe('en')
    expect(resolveLocaleLanguage({ [LOCALE]: LANGUAGE }, LOCALE)).toBe(LANGUAGE)
  })

  it('should restore the index the production worker loads', async () => {
    const posted: unknown[] = []
    const handler = stubWorkerGlobals(
      { [LOCALE]: encodedIndex },
      { [LOCALE]: LANGUAGE },
      posted,
    )

    await import('../src/worker/build.js')

    handler({
      data: { id: 1, locale: LOCALE, query: 'café', type: 'search' },
    })

    // oxlint-disable-next-line unicorn/no-unreadable-array-destructuring
    const [, , results] = posted[0] as [string, number, unknown[]]

    expect(results).toHaveLength(1)
  })

  it('should not throw when the worker has no language for a locale', async () => {
    const posted: unknown[] = []
    const handler = stubWorkerGlobals({ [LOCALE]: encodedIndex }, {}, posted)

    await import('../src/worker/build.js')

    handler({
      data: { id: 1, locale: LOCALE, query: 'café', type: 'search' },
    })

    expect(posted).toHaveLength(1)
  })

  it('should restore the index the development worker loads', async () => {
    const restoreDatabase = stubModule('@temp/slimsearch/index.js', {
      default: { [LOCALE]: () => Promise.resolve({ default: encodedIndex }) },
    })
    const restoreOptions = stubModule('@temp/slimsearch/worker-options.js', {
      languages: { [LOCALE]: LANGUAGE },
      sortStrategy: 'max',
    })
    const posted: unknown[] = []

    vi.stubGlobal('postMessage', (message: unknown) => posted.push(message))

    try {
      await import('../src/worker/dev.js')

      await (
        globalThis.onmessage as unknown as (event: {
          data: WorkerMessageData
        }) => Promise<void>
      )?.({
        data: { id: 1, locale: LOCALE, query: 'café', type: 'search' },
      })
    } finally {
      restoreDatabase()
      restoreOptions()
    }

    // oxlint-disable-next-line unicorn/no-unreadable-array-destructuring
    const [, , results] = posted[0] as [string, number, unknown[]]

    expect(results).toHaveLength(1)
  })

  it('should write the languages into the dev worker options', async () => {
    await prepareWorkerOptions(app, { sortStrategy: 'max' })

    const content = fs.readFileSync(
      app.dir.temp('slimsearch/worker-options.js'),
      'utf-8',
    )

    expect(content).toContain('export const sortStrategy = "max"')
    expect(content).toContain('export const languages = ')
    expect(content).toContain(`"${LOCALE}":"${LANGUAGE}"`)
  })
})
