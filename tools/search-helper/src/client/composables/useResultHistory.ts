import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { effectScope, ref } from 'vue'

import type { MatchedContent, MatchedItem } from '../../shared/index.js'
import { getSearchClientConfig } from '../define.js'
import { getResultPath } from '../utils/index.js'

const RESULT_HISTORY_STORAGE = 'VUEPRESS_SEARCH_RESULT_HISTORY'

export interface ResultHistoryItem {
  header?: string
  link: string
  display: MatchedContent[]
}

export interface ResultHistory {
  enabled: boolean
  resultHistories: Ref<ResultHistoryItem[]>
  addResultHistory: (item: MatchedItem) => void
  removeResultHistory: (index: number) => void
}

// The storage is created lazily: a site that disables the result history
// must not register storage listeners or reactive effects at all, and
// importing the module must not touch the storage.
//
// It is created in a detached scope on purpose: `useLocalStorage` registers
// its persistence watcher and its `storage` event listener in the scope that
// is active when it is created, and the first caller is `SearchResult`, which
// is unmounted when the search modal closes. A storage created in that scope
// would stop persisting as soon as the modal is closed for the first time.
const resultHistoryStorageScope = effectScope(true)

const createResultHistoryStorage = (): Ref<ResultHistoryItem[]> =>
  resultHistoryStorageScope.run(() =>
    useLocalStorage<ResultHistoryItem[]>(RESULT_HISTORY_STORAGE, []),
  )!

let searchProResultStorage: Ref<ResultHistoryItem[]> | undefined

const getSearchProResultStorage = (): Ref<ResultHistoryItem[]> => {
  searchProResultStorage ??= createResultHistoryStorage()

  return searchProResultStorage
}

// The disabled history shares one empty ref, so that repeated calls still
// return a stable ref without creating any storage or effect.
let emptyResultHistories: Ref<ResultHistoryItem[]> | undefined

const getEmptyResultHistories = (): Ref<ResultHistoryItem[]> =>
  (emptyResultHistories ??= ref<ResultHistoryItem[]>([]))

export const useResultHistory = (): ResultHistory => {
  const { resultHistoryCount } = getSearchClientConfig().options
  const enabled = resultHistoryCount > 0
  const resultHistories = enabled
    ? getSearchProResultStorage()
    : getEmptyResultHistories()

  const addResultHistory = (item: MatchedItem): void => {
    if (enabled) {
      const resultHistory: ResultHistoryItem = {
        link: getResultPath(item),
        display: item.display,
      }

      if ('header' in item) resultHistory.header = item.header

      resultHistories.value = [
        resultHistory,
        ...resultHistories.value.slice(0, resultHistoryCount - 1),
      ]
    }
  }

  const removeResultHistory = (index: number): void => {
    resultHistories.value = [
      ...resultHistories.value.slice(0, index),
      ...resultHistories.value.slice(index + 1),
    ]
  }

  return {
    enabled,
    resultHistories,
    addResultHistory,
    removeResultHistory,
  }
}
