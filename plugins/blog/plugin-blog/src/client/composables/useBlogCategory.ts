import type { ComputedRef, DeepReadonly, ShallowRef } from 'vue'
import { computed, readonly, shallowRef } from 'vue'
import { resolveRoute, useData } from 'vuepress/client'

import { categoriesMap } from '@temp/blog/category'
import { store } from '@temp/blog/store'

import type {
  BlogCategoryFrontmatterOptions,
  CategoriesMap,
} from '../../shared/index.js'
import type { BlogCategoryData } from '../typings.js'

declare const __BLOG_META_SCOPE__: string

const categoryMapRef = shallowRef(categoriesMap)

/**
 * Map of category keys to their locale configurations, generated at build time
 *
 * 构建时生成的分类键到其语言环境配置的映射
 */
export const blogCategoryMap: DeepReadonly<ShallowRef<CategoriesMap>> =
  readonly(categoryMapRef)

/**
 * Get the blog category data of the current page or of a category key
 *
 * The items are read from the blog store and resolved with the current route
 * locale. The key falls back to the `blog` frontmatter of the current page, and
 * a warning is logged with an empty result when both are missing. The
 * `currentItems` of the result is set when the current page is a category item
 * page.
 *
 * 获取当前页面或某个分类键的博客分类数据
 *
 * 项目会从博客存储中读取，并按当前路由语言环境解析。分类键会回退到当前页面的 `blog`
 * frontmatter，缺失时会打印警告并返回空数据。命中分类子项页面时，结果的 `currentItems` 会被填充。
 *
 * @example
 *   const blogCategory = useBlogCategory('category')
 *
 * @param key - Category key to get data for / 要获取数据的分类键
 * @returns Computed blog category data / 计算得到的博客分类数据
 */
export const useBlogCategory = <
  Info extends Record<string, unknown> = Record<string, unknown>,
>(
  key?: string,
): ComputedRef<BlogCategoryData<Info>> => {
  const { frontmatter, page, routeLocale } = useData<{
    blog?: BlogCategoryFrontmatterOptions
  }>()

  return computed(() => {
    const mapKey = key ?? frontmatter.value.blog?.key ?? ''

    if (!mapKey) {
      // oxlint-disable-next-line no-console
      console.warn(`useBlogCategory: key not found`)

      // Fallback data
      return { path: '/', map: {} }
    }

    if (!(mapKey in categoryMapRef.value))
      throw new Error(`useBlogCategory: key ${mapKey} is invalid`)

    const currentMap = categoryMapRef.value[mapKey][routeLocale.value]
    const result: BlogCategoryData<Info> = {
      path: currentMap.path,
      map: {},
    }

    for (const [category, categoryMap] of Object.entries(currentMap.map)) {
      result.map[category] = { path: categoryMap.path, items: [] }

      for (const index of categoryMap.indexes) {
        const { path, meta } = resolveRoute(store[index])

        result.map[category].items.push({
          path,
          info:
            __BLOG_META_SCOPE__ === ''
              ? (meta as Info)
              : (meta[__BLOG_META_SCOPE__] as Info),
        })
      }

      if (page.value.path === categoryMap.path)
        result.currentItems = result.map[category].items
    }

    return result
  })
}

if (__VUEPRESS_DEV__ && (import.meta.webpackHot || import.meta.hot)) {
  __VUE_HMR_RUNTIME__.updateBlogCategory = (value: CategoriesMap): void => {
    categoryMapRef.value = value
  }
}
