import type { ComputedRef, MaybeRef } from 'vue'
import { computed, toValue } from 'vue'
import { useRouteLocale } from 'vuepress/client'
import type { LocaleData } from 'vuepress/shared'

import type { ExactLocaleConfig } from '../../shared/index.js'

/**
 * Composables for current locale config
 *
 * 获取当前本地化配置的组合函数
 *
 * @example
 *   const locale = useLocaleConfig({
 *     '/': { title: 'Home' },
 *     '/zh/': { title: '首页' },
 *   })
 *
 * @param localesConfig - Client locale config / 客户端本地化配置
 * @returns Current locale config / 当前本地化配置
 */
export const useLocaleConfig = <Locale extends LocaleData>(
  localesConfig: MaybeRef<ExactLocaleConfig<Locale>>,
): ComputedRef<Locale> => {
  const routeLocale = useRouteLocale()

  return computed(() => {
    const config = toValue(localesConfig)

    return (
      config[routeLocale.value] ??
      // fallback to root locale config
      config['/'] ??
      // falling back to first locale config that exists
      Object.values(config)[0]
    )
  })
}

/**
 * Short alias of `useLocaleConfig`
 *
 * `useLocaleConfig` 的简短别名
 *
 * @example
 *   const locale = useLocale({
 *     '/': { title: 'Home' },
 *     '/zh/': { title: '首页' },
 *   })
 *
 * @param localesConfig - Client locale config / 客户端本地化配置
 * @returns Current locale config / 当前本地化配置
 */
export const useLocale = useLocaleConfig
