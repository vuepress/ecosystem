import { useLocalStorage } from '@vueuse/core'
import type { Ref } from 'vue'
import { effectScope, ref } from 'vue'

import type { MatchedContent, MatchedItem } from '../../shared/index.js'
import { getSearchClientConfig } from '../define.js'
import { getResultPath } from '../utils/index.js'

const RESULT_HISTORY_STORAGE = 'VUEPRESS_SEARCH_RESULT_HISTORY'

/**
 * A result recorded in the result history
 *
 * 记录在结果历史中的搜索结果
 */
export interface ResultHistoryItem {
  /** Header of the result / 搜索结果的标题 */
  header?: string

  /** Link of the result / 搜索结果的链接 */
  link: string

  /** Matched content of the result / 搜索结果的匹配内容 */
  display: MatchedContent[]
}

/**
 * Result history state
 *
 * 结果历史状态
 */
export interface ResultHistory {
  /** Whether the result history is enabled / 是否启用结果历史 */
  enabled: boolean

  /** Recorded results / 已记录的搜索结果 */
  resultHistories: Ref<ResultHistoryItem[]>

  /**
   * Add a result to the history
   *
   * 添加搜索结果到历史记录
   *
   * @param item - Result to add / 要添加的搜索结果
   */
  addResultHistory: (item: MatchedItem) => void

  /**
   * Remove a result from the history by index
   *
   * 根据索引移除结果历史
   *
   * @param index - Index to remove / 要移除的索引
   */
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

/**
 * Get the result history state
 *
 * 获取结果历史状态
 *
 * @example
 *   import { useResultHistory } from '@vuepress/search-helper/client'
 *
 *   const { addResultHistory, resultHistories } = useResultHistory()
 *   addResultHistory({ type: 'title', id: 0, display: [] })
 *
 * @returns Result history state / 结果历史状态
 */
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
        ...resultHistories.value.filter(
          (history) => history.link !== resultHistory.link,
        ),
      ].slice(0, resultHistoryCount)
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
