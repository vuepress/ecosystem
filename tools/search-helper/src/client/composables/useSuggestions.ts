import { startsWith } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { Ref } from 'vue'
import { onMounted, ref } from 'vue'
import { useData } from 'vuepress/client'

import { getSearchClientConfig } from '../define.js'
import { useSearchOptions } from '../helpers/index.js'
import { getSearchWorker, isWorkerTerminatedError } from '../utils/index.js'

export interface SuggestionsRef {
  enabled: boolean
  suggestions: Ref<string[]>
}

export const useSuggestions = (queries: Ref<string[]>): SuggestionsRef => {
  const suggestions = ref<string[]>([])
  // The flag is resolved by the plugin on the node side, so that every plugin
  // can enable or disable suggestions with its own option
  const { suggestion = true } = getSearchClientConfig().options

  if (suggestion) {
    const { page, routeLocale } = useData()
    const searchOptions = useSearchOptions()

    let suggestRunId = 0

    const performSuggestion = (query: string): void => {
      suggestRunId += 1
      const currentRunId = suggestRunId
      const {
        resultsFilter: _r,
        querySplitter: _q,
        suggestionsFilter = (items: string[]): string[] => items,
        ...options
      } = searchOptions.value

      if (query.length >= 3) {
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
      } else {
        suggestions.value = []
      }
    }

    onMounted(() => {
      watchImmediate([queries, routeLocale], ([newQueries]) => {
        performSuggestion(newQueries.join(' '))
      })
    })
  }

  return {
    enabled: suggestion,
    suggestions,
  }
}
