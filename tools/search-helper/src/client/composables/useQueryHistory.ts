import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { effectScope, ref } from 'vue'

import { getSearchClientConfig } from '../define.js'

const QUERY_HISTORY_STORAGE = 'VUEPRESS_SEARCH_QUERY_HISTORY'

/**
 * Query history state
 *
 * 查询历史状态
 */
export interface QueryHistory {
  /** Whether the query history is enabled / 是否启用查询历史 */
  enabled: boolean

  /** Recorded queries / 已记录的查询 */
  queryHistories: Ref<string[]>

  /**
   * Add a query to the history
   *
   * 添加查询到历史记录
   *
   * @param item - Query to add / 要添加的查询
   */
  addQueryHistory: (item: string) => void

  /**
   * Remove a query from the history by index
   *
   * 根据索引移除查询历史
   *
   * @param index - Index to remove / 要移除的索引
   */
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

/**
 * Get the query history state
 *
 * 获取查询历史状态
 *
 * @example
 *   import { useQueryHistory } from '@vuepress/search-helper/client'
 *
 *   const { enabled, queryHistories, addQueryHistory } = useQueryHistory()
 *   addQueryHistory('vuepress')
 *
 * @returns Query history state / 查询历史状态
 */
export const useQueryHistory = (): QueryHistory => {
  const { queryHistoryCount } = getSearchClientConfig().options
  const enabled = queryHistoryCount > 0
  const queryHistories = enabled
    ? getSearchProQueryStorage()
    : getEmptyQueryHistories()

  const addQueryHistory = (item: string): void => {
    if (enabled) {
      queryHistories.value = [
        item,
        ...queryHistories.value.filter((history) => history !== item),
      ].slice(0, queryHistoryCount)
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
