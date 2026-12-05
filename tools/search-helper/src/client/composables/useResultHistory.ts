import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { ref } from 'vue'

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
let searchProResultStorage: Ref<ResultHistoryItem[]> | undefined

const getSearchProResultStorage = (): Ref<ResultHistoryItem[]> => {
  searchProResultStorage ??= useLocalStorage<ResultHistoryItem[]>(
    RESULT_HISTORY_STORAGE,
    [],
  )

  return searchProResultStorage
}

export const useResultHistory = (): ResultHistory => {
  const { resultHistoryCount } = getSearchClientConfig().options
  const enabled = resultHistoryCount > 0
  const resultHistories = enabled
    ? getSearchProResultStorage()
    : ref<ResultHistoryItem[]>([])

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
