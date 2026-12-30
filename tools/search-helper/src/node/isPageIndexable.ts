import type { Page } from 'vuepress/core'

/**
 * Whether a page should be indexed.
 *
 * A page is indexable when it is not filtered out by `filter` and does not set
 * `search: false` in its frontmatter.
 *
 * 页面是否应该被索引。
 *
 * 当页面未被 `filter` 过滤掉，且未在其 frontmatter 中设置 `search: false` 时，它会被索引。
 *
 * @example
 *   import { isPageIndexable } from '@vuepress/search-helper'
 *
 *   isPageIndexable(page, (page) => page.path.startsWith('/guide/'))
 *   isPageIndexable(page)
 *
 * @param page - VuePress page / VuePress 页面
 * @param filter - Filter pages to be indexed / 过滤需要索引的页面
 * @returns Whether the page should be indexed / 是否索引该页面
 */
export const isPageIndexable = <
  ExtraPageData extends Record<string, unknown>,
  ExtraPageFrontmatter extends Record<string, unknown> = Record<
    string,
    unknown
  >,
>(
  page: Page<ExtraPageData, ExtraPageFrontmatter>,
  filter?: (page: Page) => boolean,
): boolean => (filter?.(page) ?? true) && page.frontmatter.search !== false
