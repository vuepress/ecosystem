import { useDebounceFn, watchImmediate } from '@vueuse/core'
import type { Ref } from 'vue'
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useData } from 'vuepress/client'

import type { SearchResult } from '../../shared/index.js'
import { getSearchClientConfig } from '../define.js'
import { useSearchOptions } from '../helpers/index.js'
import { getSearchWorker, isWorkerTerminatedError } from '../utils/index.js'

export interface Results {
  results: Ref<SearchResult[]>
  isSearching: Ref<boolean>
}

export const useResults = (queries: Ref<string[]>): Results => {
  const { page, routeLocale } = useData()
  const searchOptions = useSearchOptions()
  const { options } = getSearchClientConfig()

  const searchingProcessNumber = ref(0)
  const isSearching = computed(() => searchingProcessNumber.value > 0)
  const results = shallowRef<SearchResult[]>([])

  const performSearch = useDebounceFn(
    (query: string): void => {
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
            results.value = items
          })
          // oxlint-disable-next-line promise/prefer-await-to-callbacks
          .catch((err: unknown) => {
            searchingProcessNumber.value -= 1

            // The worker is destroyed after the modal is closed, so the
            // requests that are still pending are expected to be rejected
            if (isWorkerTerminatedError(err)) return

            // oxlint-disable-next-line no-console
            console.warn(err)

            if (!searchingProcessNumber.value) results.value = []
          })
      } else {
        results.value = []
      }
    },
    options.searchDelay - options.suggestDelay,
    { maxWait: 5000 },
  )

  onMounted(() => {
    watchImmediate([queries, routeLocale], ([newQueries]) =>
      performSearch(newQueries.join(' ')),
    )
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
