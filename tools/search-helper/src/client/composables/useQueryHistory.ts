import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { ref } from 'vue'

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
let searchProQueryStorage: Ref<string[]> | undefined

const getSearchProQueryStorage = (): Ref<string[]> => {
  searchProQueryStorage ??= useLocalStorage<string[]>(QUERY_HISTORY_STORAGE, [])

  return searchProQueryStorage
}

export const useQueryHistory = (): QueryHistory => {
  const { queryHistoryCount } = getSearchClientConfig().options
  const enabled = queryHistoryCount > 0
  const queryHistories = enabled
    ? getSearchProQueryStorage()
    : ref<string[]>([])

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
