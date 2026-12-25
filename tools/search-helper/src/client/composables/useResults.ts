import { useDebounceFn, watchImmediate } from '@vueuse/core'
import type { Ref } from 'vue'
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useData } from 'vuepress/client'

import type { SearchResult } from '../../shared/index.js'
import { getSearchClientConfig } from '../define.js'
import { useSearchOptions } from '../helpers/index.js'
import { getSearchWorker, isWorkerTerminatedError } from '../utils/index.js'

/**
 * Search results state
 *
 * 搜索结果状态
 */
export interface Results {
  /** Matched results / 匹配到的结果 */
  results: Ref<SearchResult[]>

  /** Whether a search is in progress / 是否正在搜索 */
  isSearching: Ref<boolean>
}

/**
 * Search the pages and get the matched results
 *
 * The search is debounced and only the result of the latest query is kept. The
 * `resultsFilter` option is applied to the matched results. Changing the search
 * options refreshes the results for the current queries.
 *
 * 搜索页面并获取匹配到的结果
 *
 * 搜索会被防抖处理，且只保留最新一次查询的结果。匹配到的结果会经过 `resultsFilter` 选项处理。 搜索选项变化时会刷新当前搜索词的结果。
 *
 * @example
 *   import { useResults } from '@vuepress/search-helper/client'
 *   import { ref } from 'vue'
 *
 *   const queries = ref(['vuepress'])
 *   const { results, isSearching } = useResults(queries)
 *
 * @param queries - Search queries, which are joined with spaces / 搜索词，会以空格拼接
 * @returns Matched results and the searching state / 匹配到的结果与搜索状态
 */
export const useResults = (queries: Ref<string[]>): Results => {
  const { page, routeLocale } = useData()
  const searchOptions = useSearchOptions()
  const { options } = getSearchClientConfig()

  let searchRunId = 0

  const searchingProcessNumber = ref(0)
  const isSearching = computed(() => searchingProcessNumber.value > 0)
  const results = shallowRef<SearchResult[]>([])

  const performSearch = useDebounceFn(
    (query: string): void => {
      searchRunId += 1
      const currentRunId = searchRunId
      const {
        resultsFilter = (items: SearchResult[]): SearchResult[] => items,
        querySplitter: _q,
        suggestionsFilter: _s,
        ...rest
      } = searchOptions.value

      if (query) {
        searchingProcessNumber.value += 1

        getSearchWorker()
          .search(query, routeLocale.value, rest)
          .then((items) =>
            resultsFilter(items, query, routeLocale.value, page.value),
          )
          .then((items) => {
            searchingProcessNumber.value -= 1
            if (currentRunId === searchRunId) results.value = items
          })
          // oxlint-disable-next-line promise/prefer-await-to-callbacks
          .catch((err: unknown) => {
            searchingProcessNumber.value -= 1

            // The worker is destroyed after the modal is closed, so the
            // requests that are still pending are expected to be rejected
            if (isWorkerTerminatedError(err)) return

            // Ignore the failure of a request that is no longer current
            if (currentRunId !== searchRunId) return

            // oxlint-disable-next-line no-console
            console.warn(err)
            results.value = []
          })
      } else {
        results.value = []
      }
    },
    options.searchDelay,
    { maxWait: 5000 },
  )

  onMounted(() => {
    watchImmediate([queries, routeLocale, searchOptions], ([newQueries]) => {
      const query = newQueries.join(' ')

      if (!query) {
        searchRunId += 1
        performSearch.cancel()
        results.value = []
        return
      }

      void performSearch(query)
    })
  })

  // A pending search must not recreate the worker after the modal is closed
  onUnmounted(() => {
    performSearch.cancel()
  })

  return {
    isSearching,
    results,
  }
}
