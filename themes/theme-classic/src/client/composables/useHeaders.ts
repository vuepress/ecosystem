import type { HeaderItem } from '@vuepress/helper/client'
import { getHeaders } from '@vuepress/helper/client'
import { injectLocal, provideLocal } from '@vueuse/core'
import type { InjectionKey, Ref } from 'vue'
import { computed, ref } from 'vue'
import { onContentUpdated } from 'vuepress/client'

import { useData } from '@theme/useData'

/**
 * Ref of the headers of the current page
 *
 * 当前页面标题的引用
 */
export type HeadersRef = Ref<HeaderItem[]>

/**
 * Injection key of the headers ref
 *
 * 标题引用的注入键
 */
export const headersSymbol: InjectionKey<HeadersRef> = Symbol('headers')

/**
 * Inject headers
 *
 * 注入标题
 *
 * @returns Headers ref / 标题引用
 */
export const useHeaders = (): HeadersRef => {
  const headers = injectLocal(headersSymbol)

  if (!headers) throw new Error('useHeaders() is called without provider.')

  return headers
}

/**
 * Create the headers ref and provide it as a global computed in setup
 *
 * 创建标题引用，并在 setup 中作为全局计算属性提供
 */
export const setupHeaders = (): void => {
  const { frontmatter, themeLocale } = useData()

  const headersRef: HeadersRef = ref([])
  const levels = computed(
    () => frontmatter.value.sidebarDepth ?? themeLocale.value.sidebarDepth ?? 2,
  )

  const updateHeaders = (): void => {
    if (levels.value <= 0) {
      headersRef.value = []
      return
    }

    headersRef.value = getHeaders({
      levels: [2, levels.value + 1],
      ignore: ['.vp-badge'],
    })
  }

  provideLocal(headersSymbol, headersRef)

  onContentUpdated((reason) => {
    if (reason === 'beforeUnmount') headersRef.value = []
    else updateHeaders()
  })
}
