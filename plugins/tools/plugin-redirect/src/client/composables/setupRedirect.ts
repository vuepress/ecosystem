import { onMounted } from 'vue'
import { useData, useRoute, useRouter } from 'vuepress/client'

import type { RedirectBehaviorConfig } from '../../shared/index.js'
import { statusSessionStorage } from '../utils/index.js'
import { useRedirectLocation } from './useRedirectLocation.js'

export interface LocaleInfo {
  lang: string
  localePath: string
}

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
