import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { computed } from 'vue'

import type { ThemeConfig } from '../../shared/index.js'
import { useThemeI18n } from './useThemeI18n.js'
import { usePageRelativePath, useThemePageData } from './useThemePageData.js'

export const useEditLink = () => {
  const theme = useThemeLocaleData<ThemeConfig>()
  const i18n = useThemeI18n()
  const page = useThemePageData()
  const relativePath = usePageRelativePath()

  return computed(() => {
    const { pattern = '' } = theme.value.editLink || {}
    let url: string
    if (typeof pattern === 'function') {
      // the callback receives the native VuePress page data of the current page
      url = pattern(page.value)
    } else {
      url = pattern.replace(/:path/g, relativePath.value)
    }

    return { url, text: i18n.value.editLinkText }
  })
}
