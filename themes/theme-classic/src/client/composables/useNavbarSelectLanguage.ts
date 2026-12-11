import { useRoutePaths } from '@vuepress/helper/client'
import { tryDecodePath } from '@vuepress/theme-helper/shared'
import { useMounted } from '@vueuse/core'
import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { useRoute } from 'vuepress/client'

import { useData } from '@theme/useData'

import type { NavbarItem } from '../typings.js'

/**
 * Get the navbar config of the language selection dropdown
 *
 * 获取语言选择下拉框的导航栏配置
 *
 * @example
 *   import { useNavbarSelectLanguage } from '@vuepress/theme-classic/client'
 *
 *   const selectLanguageNavbar = useNavbarSelectLanguage()
 *
 * @returns Resolved navbar items of the dropdown / 解析后的下拉框导航栏条目
 */
export const useNavbarSelectLanguage = (): ComputedRef<NavbarItem[]> => {
  const route = useRoute()
  const routePaths = useRoutePaths()
  const { routeLocale, site, theme, themeLocale } = useData()

  const isMounted = useMounted()

  return computed<NavbarItem[]>(() => {
    const localePaths = Object.keys(site.value.locales)
    // do not display language selection dropdown if there is only one language
    if (localePaths.length < 2) return []

    const currentPath = route.path
    const currentFullPath = route.fullPath
    // the route path of a hard refresh is percent-encoded, while the route
    // locale and the route table are decoded
    const decodedPath = tryDecodePath(currentPath)

    const languageDropdown: NavbarItem = {
      text: `${themeLocale.value.selectLanguageText}`,
      ariaLabel: `${
        themeLocale.value.selectLanguageAriaLabel ??
        themeLocale.value.selectLanguageText
      }`,
      children: localePaths.map((targetLocalePath) => {
        // target locale config of this language link
        const targetSiteLocale = site.value.locales?.[targetLocalePath] ?? {}
        const targetThemeLocale = theme.value.locales?.[targetLocalePath] ?? {}
        const targetLang = `${targetSiteLocale.lang}`

        const text = targetThemeLocale.selectLanguageName ?? targetLang

        // if the target locale is the current locale
        // stay at current link
        if (targetLocalePath === routeLocale.value) {
          return {
            text,
            activeMatch: '.',
            link: isMounted.value ? currentFullPath : currentPath,
          }
        }

        // if the target language is not current language
        // try to link to the corresponding page of current page
        // or fallback to homepage
        const targetLocalePage = decodedPath.replace(
          routeLocale.value,
          targetLocalePath,
        )

        return {
          text,
          // try to keep current hash and params across languages
          // the route table stores percent-encoded page paths, while the
          // target path is decoded
          link: routePaths.value.some(
            (path) => tryDecodePath(path) === targetLocalePage,
          )
            ? isMounted.value
              ? currentFullPath.replace(currentPath, targetLocalePage)
              : targetLocalePage
            : (targetThemeLocale.home ?? targetLocalePath),
        }
      }),
    }

    return [languageDropdown]
  })
}
