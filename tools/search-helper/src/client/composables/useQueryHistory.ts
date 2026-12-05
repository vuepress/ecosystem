import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { effectScope, ref } from 'vue'

import { getSearchClientConfig } from '../define.js'

const QUERY_HISTORY_STORAGE = 'VUEPRESS_SEARCH_QUERY_HISTORY'

export interface QueryHistory {
  enabled: boolean
  queryHistories: Ref<string[]>
  addQueryHistory: (item: string) => void
  removeQueryHistory: (index: number) => void
}

// The storage is created lazily: a site that disables the query history
// must not register storage listeners or reactive effects at all, and
// importing the module must not touch the storage.
//
// It is created in a detached scope on purpose: `useLocalStorage` registers
// its persistence watcher and its `storage` event listener in the scope that
// is active when it is created, and the first caller is `SearchResult`, which
// is unmounted when the search modal closes. A storage created in that scope
// would stop persisting as soon as the modal is closed for the first time.
const queryHistoryStorageScope = effectScope(true)

const createQueryHistoryStorage = (): Ref<string[]> =>
  queryHistoryStorageScope.run(() =>
    useLocalStorage<string[]>(QUERY_HISTORY_STORAGE, []),
  )!

let searchProQueryStorage: Ref<string[]> | undefined

const getSearchProQueryStorage = (): Ref<string[]> => {
  searchProQueryStorage ??= createQueryHistoryStorage()

  return searchProQueryStorage
}

// The disabled history shares one empty ref, so that repeated calls still
// return a stable ref without creating any storage or effect.
let emptyQueryHistories: Ref<string[]> | undefined

const getEmptyQueryHistories = (): Ref<string[]> =>
  (emptyQueryHistories ??= ref<string[]>([]))

export const useQueryHistory = (): QueryHistory => {
  const { queryHistoryCount } = getSearchClientConfig().options
  const enabled = queryHistoryCount > 0
  const queryHistories = enabled
    ? getSearchProQueryStorage()
    : getEmptyQueryHistories()

  const addQueryHistory = (item: string): void => {
    if (enabled) {
      queryHistories.value = [
        ...new Set([
          item,
          ...queryHistories.value.slice(0, queryHistoryCount - 1),
        ]),
      ]
    }
  }

  const removeQueryHistory = (index: number): void => {
    queryHistories.value = [
      ...queryHistories.value.slice(0, index),
      ...queryHistories.value.slice(index + 1),
    ]
  }

  return {
    enabled,
    queryHistories,
    addQueryHistory,
    removeQueryHistory,
  }
}
