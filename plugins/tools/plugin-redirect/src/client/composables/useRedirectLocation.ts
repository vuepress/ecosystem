import { entries } from '@vuepress/helper/client'
import { usePreferredLanguages } from '@vueuse/core'
import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { useRouteLocale } from 'vuepress/client'

import type { RedirectBehaviorConfig } from '../../shared/index.js'

/**
 * Preferred locale of the visitor
 *
 * 访问者的首选语言
 */
export interface RedirectLocation {
  /**
   * Language code
   *
   * 语言代码
   */
  lang: string

  /**
   * Locale path
   *
   * 语言路径
   */
  localePath: string
}

/**
 * Resolve the locale the visitor prefers over the current one
 *
 * 解析访问者相对于当前语言更偏好的语言
 *
 * @param behaviorConfig - Resolved behavior config / 解析后的行为配置
 * @returns The preferred locale, or `null` when the current locale already
 *   matches or no other preferred locale is available / 首选语言；当前语言已匹配
 *   或无其他首选语言可用时为 `null`
 */
export const useRedirectLocation = (
  behaviorConfig: RedirectBehaviorConfig,
): ComputedRef<RedirectLocation | null> => {
  const languages = usePreferredLanguages()
  const routeLocale = useRouteLocale()

  const localeEntries = entries(behaviorConfig.config)

  return computed(() => {
    if (localeEntries.some(([key]) => routeLocale.value === key)) {
      for (const language of languages.value) {
        for (const [localePath, langs] of localeEntries) {
          if (langs.includes(language)) {
            // oxlint-disable-next-line max-depth
            if (localePath === routeLocale.value) return null

            return {
              lang: language,
              localePath,
            }
          }
        }
      }
    }

    return null
  })
}
