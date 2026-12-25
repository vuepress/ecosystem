import { startsWith } from '@vuepress/helper/client'
import { useDebounceFn, watchImmediate } from '@vueuse/core'
import type { Ref } from 'vue'
import { onMounted, onUnmounted, ref } from 'vue'
import { useData, useLang } from 'vuepress/client'

import { getSearchClientConfig } from '../define.js'
import { useSearchOptions } from '../helpers/index.js'
import {
  getSearchWorker,
  isCJKLang,
  isWorkerTerminatedError,
} from '../utils/index.js'

/**
 * Search suggestions state
 *
 * 搜索建议状态
 */
export interface SuggestionsRef {
  /** Whether the suggestions are enabled / 是否启用搜索建议 */
  enabled: boolean

  /** Suggested queries / 建议的搜索词 */
  suggestions: Ref<string[]>
}

/**
 * Get the suggested queries of the search queries
 *
 * The suggestions are only requested when they are enabled by the plugin, and
 * the query must be at least 3 characters long for non-CJK languages or at
 * least 1 character long for CJK languages. Changing the search options
 * refreshes the suggestions for the current queries. The query is prepended to
 * the result when the first suggestion does not start with it. The
 * `suggestionsFilter` option is applied to the suggested queries.
 *
 * 获取搜索词的建议查询
 *
 * 只有在插件启用搜索建议，且搜索词在非 CJK 语言中不少于 3 个字符、在 CJK 语言中不少于 1
 * 个字符时才会请求建议。搜索选项变化时会刷新当前搜索词的建议。当第一个建议不以搜索词开头时，搜索词会被添加到结果最前面。建议的搜索词会经过
 * `suggestionsFilter` 选项处理。
 *
 * @example
 *   import { useSuggestions } from '@vuepress/search-helper/client'
 *   import { ref } from 'vue'
 *
 *   const queries = ref(['vue'])
 *   const { enabled, suggestions } = useSuggestions(queries)
 *
 * @param queries - Search queries, which are joined with spaces / 搜索词，会以空格拼接
 * @returns Whether the suggestions are enabled and the suggested queries /
 *   是否启用搜索建议与建议的搜索词
 */
export const useSuggestions = (queries: Ref<string[]>): SuggestionsRef => {
  const suggestions = ref<string[]>([])
  // The flag is resolved by the plugin on the node side, so that every plugin
  // can enable or disable suggestions with its own option
  const { suggestion = true } = getSearchClientConfig().options

  if (suggestion) {
    const { page, routeLocale } = useData()
    const lang = useLang()
    const searchOptions = useSearchOptions()

    let suggestRunId = 0

    const performSuggestion = useDebounceFn(
      (query: string): void => {
        suggestRunId += 1
        const currentRunId = suggestRunId
        const {
          resultsFilter: _r,
          querySplitter: _q,
          suggestionsFilter = (items: string[]): string[] => items,
          ...options
        } = searchOptions.value

        getSearchWorker()
          .suggest(query, routeLocale.value, options)
          .then((items) =>
            suggestionsFilter(items, query, routeLocale.value, page.value),
          )
          .then((items) => {
            if (currentRunId !== suggestRunId) return

            suggestions.value = items.length
              ? startsWith(items[0], query) &&
                !items[0].slice(query.length).includes(' ')
                ? items
                : [query, ...items]
              : []
          })
          // oxlint-disable-next-line promise/prefer-await-to-callbacks
          .catch((err: unknown) => {
            if (currentRunId !== suggestRunId) return

            // The worker is destroyed after the modal is closed, so the
            // requests that are still pending are expected to be rejected
            if (isWorkerTerminatedError(err)) return

            // oxlint-disable-next-line no-console
            console.error(err)
          })
      },
      getSearchClientConfig().options.suggestDelay,
      { maxWait: 5000 },
    )

    onMounted(() => {
      watchImmediate(
        [queries, routeLocale, searchOptions, lang],
        ([newQueries]) => {
          const query = newQueries.join(' ')
          const minQueryLength = isCJKLang(lang.value) ? 1 : 3

          if (query.length < minQueryLength) {
            suggestRunId += 1
            performSuggestion.cancel()
            suggestions.value = []
            return
          }

          void performSuggestion(query)
        },
      )
    })

    // A pending suggestion must not write back after the modal is closed
    onUnmounted(() => {
      suggestRunId += 1
      performSuggestion.cancel()
    })
  }

  return {
    enabled: suggestion,
    suggestions,
  }
}
