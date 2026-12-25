import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import type { PageHeader } from 'vuepress/shared'

import type { SearchIndex, SearchIndexItem } from '../../shared/index.js'
import { isQueryMatched } from '../utils/index.js'

/**
 * Suggestion of the search box
 *
 * 搜索框的建议项
 */
export interface SearchSuggestion {
  /** Link to the suggestion / 建议项的链接 */
  link: string

  /** Title of the page / 页面标题 */
  title: string

  /** Title of the matched heading / 匹配到的标题 */
  header?: string
}

/**
 * Get the search suggestions of a query
 *
 * The search index is filtered by the current locale first. Pages are matched
 * by their title and extra fields, and headings are matched by their title.
 *
 * 获取某个查询的搜索建议
 *
 * 首先按当前语言环境过滤搜索索引。页面会根据其标题与额外字段进行匹配，标题会根据其标题文本进行匹配。
 *
 * @example
 *   import { useSearchSuggestions } from '@vuepress/plugin-search/client'
 *   import { ref } from 'vue'
 *
 *   const suggestions = useSearchSuggestions({
 *     searchIndex,
 *     routeLocale,
 *     query: ref('vuepress'),
 *     maxSuggestions: ref(5),
 *   })
 *
 * @param searchIndex - Reference of the search index / 搜索索引的引用
 * @param routeLocale - Reference of the current locale path / 当前语言路径的引用
 * @param query - Reference of the search query / 搜索词的引用
 * @param maxSuggestions - Reference of the maximum number of suggestions /
 *   最大建议数量的引用
 * @returns Computed search suggestions / 计算得到的搜索建议
 */
export const useSearchSuggestions = ({
  searchIndex,
  routeLocale,
  query,
  maxSuggestions,
}: {
  searchIndex: Ref<SearchIndex>
  routeLocale: Ref<string>
  query: Ref<string>
  maxSuggestions: Ref<number>
}): ComputedRef<SearchSuggestion[]> => {
  // filter search index of current locale
  const localeSearchIndex = computed(() =>
    searchIndex.value.filter((item) => item.pathLocale === routeLocale.value),
  )

  return computed(() => {
    const searchStr = query.value.trim().toLowerCase()
    if (!searchStr) return []

    const suggestions: SearchSuggestion[] = []

    const matchPageHeader = (
      searchIndexItem: SearchIndexItem,
      header: PageHeader,
    ): void => {
      if (isQueryMatched(searchStr, [header.title])) {
        suggestions.push({
          link: `${searchIndexItem.path}#${header.slug}`,
          title: searchIndexItem.title,
          header: header.title,
        })
      }

      for (const child of header.children) {
        if (suggestions.length >= maxSuggestions.value) return

        matchPageHeader(searchIndexItem, child)
      }
    }

    for (const searchIndexItem of localeSearchIndex.value) {
      if (suggestions.length >= maxSuggestions.value) break

      // match page title and extra fields
      if (
        isQueryMatched(searchStr, [
          searchIndexItem.title,
          ...searchIndexItem.extraFields,
        ])
      ) {
        suggestions.push({
          link: searchIndexItem.path,
          title: searchIndexItem.title,
        })
        continue
      }

      // match page headers
      for (const header of searchIndexItem.headers) {
        if (suggestions.length >= maxSuggestions.value) break

        matchPageHeader(searchIndexItem, header)
      }
    }

    return suggestions
  })
}
