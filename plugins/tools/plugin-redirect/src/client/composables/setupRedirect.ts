import { onMounted } from 'vue'
import { useData, useRoute, useRouter } from 'vuepress/client'

import type { RedirectBehaviorConfig } from '../../shared/index.js'
import { statusSessionStorage } from '../utils/index.js'
import { useRedirectLocation } from './useRedirectLocation.js'

/**
 * Locale info of the visitor
 *
 * 访问者的语言信息
 */
export interface LocaleInfo {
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
 * Redirect the visitor in direct mode
 *
 * Registers a mounted hook that redirects the visitor when their preferred
 * locale differs from the current one. It is wired only in `direct` mode; in
 * component mode, `RedirectModal` / `RedirectPopup` handle the redirect.
 *
 * 在直接模式下重定向访问者
 *
 * 注册一个页面挂载钩子，在访问者的首选语言与当前语言不同时执行重定向。 该逻辑仅在 `direct` 模式下接入；组件模式下由
 * `RedirectModal` / `RedirectPopup` 负责重定向。
 *
 * @param behaviorConfig - Resolved behavior config / 解析后的行为配置
 */
export const setupRedirect = (behaviorConfig: RedirectBehaviorConfig): void => {
  const { routeLocale, site } = useData()
  const route = useRoute()
  const router = useRouter()
  const redirectLocation = useRedirectLocation(behaviorConfig)
  const warnedLocalePaths = new Set<string>()

  const isLocaleDefined = (localePath: string): boolean => {
    if (site.value.locales[localePath]) return true

    if (!warnedLocalePaths.has(localePath)) {
      warnedLocalePaths.add(localePath)
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-redirect] Locale "${localePath}" is not defined in the site locales, the redirect is skipped.`,
      )
    }

    return false
  }

  onMounted(() => {
    if (
      redirectLocation.value &&
      !statusSessionStorage.value[routeLocale.value] &&
      isLocaleDefined(redirectLocation.value.localePath)
    ) {
      void router.replace(
        route.fullPath.replace(
          routeLocale.value,
          redirectLocation.value.localePath,
        ),
      )
      statusSessionStorage.value[routeLocale.value] = true
    }
  })
}
