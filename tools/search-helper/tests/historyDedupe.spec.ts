// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import type { QueryHistory } from '../src/client/composables/useQueryHistory.js'
import type { ResultHistory } from '../src/client/composables/useResultHistory.js'
import type { SearchClientConfig } from '../src/client/define.js'
import type { MatchedItem } from '../src/shared/index.js'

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
  store: {
    0: '/page-a.html',
    1: '/page-b.html',
    2: '/page-c.html',
  },
})

const importComposables = async (): Promise<{
  setSearchClientConfig: (config: SearchClientConfig) => void
  useQueryHistory: () => QueryHistory
  useResultHistory: () => ResultHistory
}> => {
  const { setSearchClientConfig } = await import('../src/client/define.js')
  const { useQueryHistory } =
    await import('../src/client/composables/useQueryHistory.js')
  const { useResultHistory } =
    await import('../src/client/composables/useResultHistory.js')

  return { setSearchClientConfig, useQueryHistory, useResultHistory }
}

const resetHistoryStorage = (): void => {
  vi.resetModules()
  localStorage.clear()
}

const headingItem = (id: number, anchor: string): MatchedItem => ({
  type: 'heading',
  id,
  anchor,
  display: [],
})

describe('search history dedupe', () => {
  it('moves a re-added query to the front without dropping the other entries', async () => {
    resetHistoryStorage()

    const { setSearchClientConfig, useQueryHistory } = await importComposables()

    setSearchClientConfig(createConfig(3, 0))

    const { queryHistories, addQueryHistory } = useQueryHistory()

    addQueryHistory('a')
    addQueryHistory('b')
    addQueryHistory('c')
    addQueryHistory('b')

    expect(queryHistories.value).toStrictEqual(['b', 'c', 'a'])
  })

  it('moves a re-added result to the front without duplicating its link', async () => {
    resetHistoryStorage()

    const { setSearchClientConfig, useResultHistory } =
      await importComposables()

    setSearchClientConfig(createConfig(0, 3))

    const { resultHistories, addResultHistory } = useResultHistory()

    addResultHistory(headingItem(0, 'x'))
    addResultHistory(headingItem(1, 'y'))
    addResultHistory(headingItem(2, 'z'))
    addResultHistory(headingItem(1, 'y'))

    expect(resultHistories.value.map(({ link }) => link)).toStrictEqual([
      '/page-b.html#y',
      '/page-c.html#z',
      '/page-a.html#x',
    ])
  })
})
