import type { ComputedRef, DeepReadonly, ShallowRef } from 'vue'
import { computed, readonly, shallowRef } from 'vue'
import { resolveRoute, useData } from 'vuepress/client'

import { store } from '@temp/blog/store'
import { typesMap } from '@temp/blog/type'

import type {
  BlogTypeFrontmatterOptions,
  TypesMap,
} from '../../shared/index.js'
import type { BlogTypeData } from '../typings.js'

declare const __BLOG_META_SCOPE__: string

const typeMapRef = shallowRef(typesMap)

/**
 * Map of type keys to their locale configurations, generated at build time
 *
 * 构建时生成的类型键到其语言环境配置的映射
 */
export const blogTypeMap: DeepReadonly<ShallowRef<TypesMap>> =
  readonly(typeMapRef)

/**
 * Get the blog type data of the current page or of a type key
 *
 * The items are read from the blog store and resolved with the current route
 * locale. The key falls back to the `blog` frontmatter of the current page, and
 * a warning is logged with an empty result when both are missing.
 *
 * 获取当前页面或某个类型键的博客类型数据
 *
 * 项目会从博客存储中读取，并按当前路由语言环境解析。类型键会回退到当前页面的 `blog` frontmatter，两者都缺失时会打印警告并返回空数据。
 *
 * @example
 *   const blogType = useBlogType('article')
 *
 * @param key - Type key to get data for / 要获取数据的类型键
 * @returns Computed blog type data / 计算得到的博客类型数据
 */
export const useBlogType = <
  Info extends Record<string, unknown> = Record<string, unknown>,
>(
  key?: string,
): ComputedRef<BlogTypeData<Info>> => {
  const { frontmatter, routeLocale } = useData<{
    blog?: BlogTypeFrontmatterOptions
  }>()

  return computed(() => {
    const mapKey = key ?? frontmatter.value.blog?.key ?? ''

    if (!mapKey) {
      // oxlint-disable-next-line no-console
      console.warn(`useBlogType: key not found`)

      // Fallback data
      return { path: '/', items: [] }
    }

    if (!(mapKey in typeMapRef.value))
      throw new Error(`useBlogType: key ${mapKey} is invalid`)

    const configMap = typeMapRef.value[mapKey][routeLocale.value]
    const result: BlogTypeData<Info> = {
      path: configMap.path,
      items: [],
    }

    for (const index of configMap.indexes) {
      const { path, meta } = resolveRoute(store[index])

      result.items.push({
        path,
        info:
          __BLOG_META_SCOPE__ === ''
            ? (meta as Info)
            : (meta[__BLOG_META_SCOPE__] as Info),
      })
    }

    return result
  })
}

if (__VUEPRESS_DEV__ && (import.meta.webpackHot || import.meta.hot)) {
  __VUE_HMR_RUNTIME__.updateBlogType = (value: TypesMap): void => {
    typeMapRef.value = value
  }
}
