// @vitest-environment happy-dom
import type { MockInstance } from 'vitest'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import type { QueryHistory } from '../src/client/composables/useQueryHistory.js'
import type { ResultHistory } from '../src/client/composables/useResultHistory.js'
import type { SearchClientConfig } from '../src/client/define.js'

const HISTORY_STORAGE_KEYS = [
  'VUEPRESS_SEARCH_QUERY_HISTORY',
  'VUEPRESS_SEARCH_RESULT_HISTORY',
]

const createConfig = (
  queryHistoryCount: number,
  resultHistoryCount: number,
): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount,
    resultHistoryCount,
    hotKeys: [],
    worker: 'search.worker.js',
  },
  locales: {},
  store: {},
})

interface HistoryComposables {
  setSearchClientConfig: (config: SearchClientConfig) => void
  useQueryHistory: () => QueryHistory
  useResultHistory: () => ResultHistory
}

const importComposables = async (): Promise<HistoryComposables> => {
  const { setSearchClientConfig } = await import('../src/client/define.js')
  const { useQueryHistory } =
    await import('../src/client/composables/useQueryHistory.js')
  const { useResultHistory } =
    await import('../src/client/composables/useResultHistory.js')

  return { setSearchClientConfig, useQueryHistory, useResultHistory }
}

const historyStorageReads = (
  spy: MockInstance<(key: string) => string | null>,
): string[] =>
  spy.mock.calls
    .map(([key]) => key)
    .filter((key) => HISTORY_STORAGE_KEYS.includes(key))

// the history storages are read synchronously when they are created, so the
// number of storage reads tells us whether a storage was created at all
const getItemSpy = vi.spyOn(localStorage, 'getItem')

const resetHistoryStorage = (): void => {
  vi.resetModules()
  localStorage.clear()
  getItemSpy.mockClear()
}

describe('search history storage', () => {
  it('does not read the storage when the history modules are imported', async () => {
    resetHistoryStorage()

    await importComposables()

    expect(historyStorageReads(getItemSpy)).toStrictEqual([])
  })

  it('does not read the storage when both history counts are 0', async () => {
    resetHistoryStorage()

    const { setSearchClientConfig, useQueryHistory, useResultHistory } =
      await importComposables()

    setSearchClientConfig(createConfig(0, 0))
    getItemSpy.mockClear()

    const queryHistory = useQueryHistory()
    const resultHistory = useResultHistory()

    expect(queryHistory.enabled).toBe(false)
    expect(resultHistory.enabled).toBe(false)
    expect(historyStorageReads(getItemSpy)).toStrictEqual([])
    expect(queryHistory.queryHistories.value).toStrictEqual([])
    expect(resultHistory.resultHistories.value).toStrictEqual([])
  })

  it('creates each storage once when the histories are enabled', async () => {
    resetHistoryStorage()

    const { setSearchClientConfig, useQueryHistory, useResultHistory } =
      await importComposables()

    setSearchClientConfig(createConfig(5, 5))
    getItemSpy.mockClear()

    const firstQuery = useQueryHistory()
    const secondQuery = useQueryHistory()
    const firstResult = useResultHistory()
    const secondResult = useResultHistory()

    expect(firstQuery.enabled).toBe(true)
    expect(firstResult.enabled).toBe(true)
    expect(firstQuery.queryHistories).toBe(secondQuery.queryHistories)
    expect(firstResult.resultHistories).toBe(secondResult.resultHistories)
    expect(historyStorageReads(getItemSpy).sort()).toStrictEqual(
      [...HISTORY_STORAGE_KEYS].sort(),
    )
  })

  it('stores the added query history', async () => {
    resetHistoryStorage()

    const { setSearchClientConfig, useQueryHistory } = await importComposables()

    setSearchClientConfig(createConfig(2, 0))
    const { queryHistories, addQueryHistory } = useQueryHistory()

    addQueryHistory('alpha')
    addQueryHistory('beta')
    addQueryHistory('gamma')

    expect(queryHistories.value).toStrictEqual(['gamma', 'beta'])

    // the storage is persisted after the reactive effect flushes
    await nextTick()
    await vi.waitFor(() => {
      expect(
        JSON.parse(
          String(localStorage.getItem('VUEPRESS_SEARCH_QUERY_HISTORY')),
        ),
      ).toStrictEqual(['gamma', 'beta'])
    })
  })
})
