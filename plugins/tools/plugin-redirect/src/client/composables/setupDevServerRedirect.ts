import { entries, normalizePath, isLinkHttp } from '@vuepress/helper/client'
import { usePreferredLanguages, watchImmediate } from '@vueuse/core'
import { computed } from 'vue'
import {
  useRoute,
  useRouteLocale,
  useRoutePath,
  useRouter,
} from 'vuepress/client'

import { redirectMap } from '@temp/redirect/map.js'

import type { RedirectBehaviorConfig } from '../../shared/index.js'
import { resolveLocaleRedirect } from '../utils/resolveLocaleRedirect.js'

export const setupDevServerRedirect = ({
  autoLocale,
  config,
  defaultBehavior,
  defaultLocale: defaultLocalePath,
  localeFallback,
}: RedirectBehaviorConfig): void => {
  const localeEntries = Object.entries(config)
  const languages = usePreferredLanguages()
  const route = useRoute()
  const router = useRouter()
  const routeLocale = useRouteLocale()
  const routePath = useRoutePath()

  const isRootLocale = computed(() => routeLocale.value === '/')

  const handleLocaleRedirect = (): void => {
    const redirectPath = resolveLocaleRedirect({
      defaultBehavior,
      defaultLocalePath,
      languages: languages.value,
      localeEntries,
      localeFallback,
      routeFullPath: route.fullPath,
      routePath: routePath.value,
      routePaths: router.getRoutes().map(({ path }) => path),
    })

    if (redirectPath) void router.replace(redirectPath)
  }

  watchImmediate(routePath, (path) => {
    // handle redirects
    for (const [from, to] of entries(redirectMap)) {
      if (normalizePath(path.toLowerCase()) === from.toLowerCase()) {
        if (isLinkHttp(to)) window.location.replace(to)
        else void router.replace(to)

        return
      }
    }

    if (autoLocale && isRootLocale.value) handleLocaleRedirect()
  })
}
