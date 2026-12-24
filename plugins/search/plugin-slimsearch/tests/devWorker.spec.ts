import { encodeData } from '@vuepress/helper'
import { stubModule } from '@vuepress/test-utils'
import { addAll, createIndex } from 'slimsearch'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  INDEX_FIELD_CONFIG,
  createIndexTokenizer,
} from '../src/shared/index.js'
import type {
  IndexItem,
  SearchResult,
  WorkerMessageData,
} from '../src/shared/index.js'

type ChunkLoader = () => Promise<{ default: string }>

const createEncodedIndex = (
  language: string,
  heading: string,
  text: string,
): string => {
  const index = createIndex<string, IndexItem, IndexItem>({
    ...INDEX_FIELD_CONFIG,
    tokenize: createIndexTokenizer(language),
  })

  addAll(index, [{ id: '0', heading, text: [text] }])

  return encodeData(JSON.stringify(index.toJSON()))
}

const database: Record<string, ChunkLoader> = {}
let posted: unknown[]
let restoreDatabase: () => void
let restoreOptions: () => void

const request = async (data: WorkerMessageData): Promise<void> => {
  const handler = globalThis.onmessage as unknown as (event: {
    data: WorkerMessageData
  }) => Promise<void>

  await handler({ data })
}

const getSearchResults = (position: number): SearchResult[] => {
  const response = posted[position] as ['search', number, SearchResult[]]

  if (response[0] !== 'search') throw new Error('Expected a search response')

  return response[2]
}

describe('dev worker', () => {
  // oxlint-disable-next-line vitest/no-hooks
  beforeEach(() => {
    for (const locale of Object.keys(database))
      Reflect.deleteProperty(database, locale)

    posted = []
    restoreDatabase = stubModule('@temp/slimsearch/index.js', {
      default: database,
    })
    restoreOptions = stubModule('@temp/slimsearch/worker-options.js', {
      languages: { '/': 'en-US', '/zh/': 'zh-CN' },
      sortStrategy: 'max',
    })
    vi.stubGlobal('postMessage', (message: unknown) => {
      posted.push(message)
    })
    vi.resetModules()
  })

  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    restoreOptions()
    restoreDatabase()
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('should decode a locale index once for search, suggest and all requests', async () => {
    const loader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex('en-US', 'Fresh page', 'initial content'),
      }),
    )

    database['/'] = loader
    await import('../src/worker/dev.js')

    await request({ id: 1, locale: '/', query: 'fresh', type: 'search' })
    await request({ id: 2, locale: '/', query: 'fre', type: 'suggest' })
    await request({ id: 3, locale: '/', query: 'fresh', type: 'all' })
    await request({ id: 4, locale: '/', query: 'fresh', type: 'search' })

    expect(loader).toHaveBeenCalledTimes(1)
    expect(getSearchResults(0).map(({ title }) => title)).toContain(
      'Fresh page',
    )

    const suggestions = posted[1] as ['suggest', number, string[]]

    expect(suggestions[0]).toBe('suggest')
    expect(
      suggestions[2].map((suggestion) => suggestion.toLowerCase()),
    ).toContain('fresh')

    const all = posted[2] as [
      'all',
      number,
      { suggestions: string[]; results: SearchResult[] },
    ]

    expect(all[0]).toBe('all')
    expect(all[2].results.map(({ title }) => title)).toContain('Fresh page')
  })

  it('should decode again when the locale registry supplies updated data', async () => {
    const firstLoader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex('en-US', 'Fresh page', 'initial content'),
      }),
    )

    database['/'] = firstLoader
    await import('../src/worker/dev.js')

    await request({ id: 1, locale: '/', query: 'fresh', type: 'search' })

    expect(getSearchResults(0).map(({ title }) => title)).toContain(
      'Fresh page',
    )

    const secondLoader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex(
          'en-US',
          'Updated page',
          'revised material',
        ),
      }),
    )

    database['/'] = secondLoader
    await request({ id: 2, locale: '/', query: 'updated', type: 'search' })
    await request({ id: 3, locale: '/', query: 'fresh', type: 'search' })
    await request({ id: 4, locale: '/', query: 'updated', type: 'search' })

    expect(getSearchResults(1).map(({ title }) => title)).toContain(
      'Updated page',
    )
    expect(getSearchResults(2)).toHaveLength(0)
    expect(firstLoader).toHaveBeenCalledTimes(1)
    expect(secondLoader).toHaveBeenCalledTimes(1)
  })

  it('should load a new locale without restarting the worker', async () => {
    const rootLoader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex('en-US', 'Fresh page', 'root content'),
      }),
    )

    database['/'] = rootLoader
    await import('../src/worker/dev.js')

    await request({ id: 1, locale: '/', query: 'fresh', type: 'search' })

    const zhLoader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex(
          'zh-CN',
          '你好世界',
          '这是一段中文内容，用于测试搜索',
        ),
      }),
    )

    database['/zh/'] = zhLoader
    await request({ id: 2, locale: '/zh/', query: '中文', type: 'search' })

    expect(getSearchResults(1).map(({ title }) => title)).toContain('你好世界')
    expect(rootLoader).toHaveBeenCalledTimes(1)
    expect(zhLoader).toHaveBeenCalledTimes(1)
  })

  it('should return empty results for a missing locale and recover when it returns', async () => {
    database['/'] = (): Promise<{ default: string }> =>
      Promise.resolve({
        default: createEncodedIndex('en-US', 'Fresh page', 'root content'),
      })
    await import('../src/worker/dev.js')

    await request({
      id: 1,
      locale: '/missing/',
      query: 'fresh',
      type: 'search',
    })
    await request({
      id: 2,
      locale: '/missing/',
      query: 'fresh',
      type: 'suggest',
    })

    expect(getSearchResults(0)).toHaveLength(0)

    const suggestions = posted[1] as ['suggest', number, string[]]

    expect(suggestions[2]).toHaveLength(0)

    delete database['/']
    await request({ id: 3, locale: '/', query: 'fresh', type: 'search' })

    expect(getSearchResults(2)).toHaveLength(0)

    const reloadedLoader = vi.fn<ChunkLoader>(() =>
      Promise.resolve({
        default: createEncodedIndex('en-US', 'Reloaded page', 'root content'),
      }),
    )

    database['/'] = reloadedLoader
    await request({ id: 4, locale: '/', query: 'reloaded', type: 'search' })

    expect(getSearchResults(3).map(({ title }) => title)).toContain(
      'Reloaded page',
    )
    expect(reloadedLoader).toHaveBeenCalledTimes(1)
  })
})
