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

  const redirectMapEntries = new Map(
    entries(redirectMap).map(([from, to]) => [
      normalizePath(from.toLowerCase()),
      to,
    ]),
  )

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
    const to = redirectMapEntries.get(normalizePath(path.toLowerCase()))

    if (to !== undefined) {
      const target = route.hash && !to.includes('#') ? `${to}${route.hash}` : to

      if (isLinkHttp(target)) window.location.replace(target)
      else void router.replace(target)

      return
    }

    if (autoLocale && isRootLocale.value) handleLocaleRedirect()
  })
}
