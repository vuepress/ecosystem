import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { resolveEditLinkUrl } from '@vuepress/theme-helper/shared'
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
    const { pattern = '', text } = theme.value.editLink || {}
    const url = resolveEditLinkUrl({
      pattern,
      pageData: page.value,
      filePathRelative: relativePath.value,
    })

    return { url: url ?? '', text: text || i18n.value.editLinkText }
  })
}
