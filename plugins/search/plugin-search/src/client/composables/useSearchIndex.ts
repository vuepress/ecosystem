import type { Ref } from 'vue'
import { ref } from 'vue'

import { SEARCH_INDEX } from '@internal/searchIndex'

import type { SearchIndex } from '../../shared/index.js'

/**
 * Reference of the search index
 *
 * 搜索索引的引用
 */
export type SearchIndexRef = Ref<SearchIndex>

/**
 * Reactive search index
 *
 * 响应式的搜索索引
 */
export const searchIndex = ref(SEARCH_INDEX)

/**
 * Get the reactive search index
 *
 * 获取响应式的搜索索引
 *
 * @example
 *   import { useSearchIndex } from '@vuepress/plugin-search/client'
 *
 *   const searchIndex = useSearchIndex()
 *
 * @returns Reference of the search index / 搜索索引的引用
 */
export const useSearchIndex = (): SearchIndexRef => searchIndex

if (__VUEPRESS_DEV__ && (import.meta.webpackHot || import.meta.hot)) {
  __VUE_HMR_RUNTIME__.updateSearchIndex = (data: SearchIndex): void => {
    searchIndex.value = data
  }
}
