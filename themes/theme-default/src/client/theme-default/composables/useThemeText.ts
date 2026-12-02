import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { computed } from 'vue'
import { useSiteLocaleData } from 'vuepress/client'

import type { ThemeLocaleText } from '../../../shared/locales/index.js'
import { normalizeNotFoundOptions } from '../shared.js'
import type { ThemeConfig } from '../shared.js'

/**
 * Resolve the texts of the theme for the current site locale
 *
 * 解析主题在当前站点语言下的文案
 *
 * A text set by the theme options takes precedence over the built-in
 * translation of the language of the current site locale.
 *
 * 主题选项设置的文案优先于当前站点语言的内置翻译。
 *
 * @returns The resolved texts / 解析后的文案
 */
/**
 * Built-in texts injected by the theme at build time
 *
 * 主题在构建期注入的内置文案
 *
 * Only the languages used by the site locales are resolved and injected, so a
 * site never bundles the translations of the languages it does not use.
 *
 * 只解析并注入站点语言所使用到的语言，因此站点不会打包未使用语言的翻译。
 */
declare const __THEME_TEXTS__: Record<string, ThemeLocaleText> | undefined

export const useThemeText = () => {
  const theme = useThemeLocaleData<ThemeConfig>()
  const siteLocale = useSiteLocaleData()

  return computed<ThemeLocaleText>(() => {
    const injected =
      typeof __THEME_TEXTS__ === 'object' ? __THEME_TEXTS__ : undefined
    const text =
      injected?.[siteLocale.value.lang] ??
      injected?.['en-US'] ??
      Object.values(injected ?? {})[0] ??
      ({} as ThemeLocaleText)
    const themeData = theme.value
    const { docFooter, editLink, lastUpdated, outline } = themeData

    const notFound = normalizeNotFoundOptions(themeData.notFound)

    return {
      darkModeSwitchLabel:
        themeData.darkModeSwitchLabel || text.darkModeSwitchLabel,
      lightModeSwitchTitle:
        themeData.lightModeSwitchTitle || text.lightModeSwitchTitle,
      darkModeSwitchTitle:
        themeData.darkModeSwitchTitle || text.darkModeSwitchTitle,
      sidebarMenuLabel: themeData.sidebarMenuLabel || text.sidebarMenuLabel,
      returnToTopLabel: themeData.returnToTopLabel || text.returnToTopLabel,
      langMenuLabel: themeData.langMenuLabel || text.langMenuLabel,
      navMenuLabel: themeData.navMenuLabel || text.navMenuLabel,
      sidebarNavLabel: themeData.sidebarNavLabel || text.sidebarNavLabel,
      pagerLabel: themeData.pagerLabel || text.pagerLabel,
      mobileMenuLabel: themeData.mobileMenuLabel || text.mobileMenuLabel,
      extraMenuLabel: themeData.extraMenuLabel || text.extraMenuLabel,
      skipToContentLabel:
        themeData.skipToContentLabel || text.skipToContentLabel,
      editLinkText:
        (typeof editLink === 'object' ? editLink.text : undefined) ||
        text.editLinkText,
      lastUpdatedText:
        (typeof lastUpdated === 'object' ? lastUpdated.text : undefined) ||
        text.lastUpdatedText,
      contributorsText: themeData.contributorsText || text.contributorsText,
      docFooterPrev:
        typeof docFooter?.prev === 'string' && docFooter.prev
          ? docFooter.prev
          : text.docFooterPrev,
      docFooterNext:
        typeof docFooter?.next === 'string' && docFooter.next
          ? docFooter.next
          : text.docFooterNext,
      outlineLabel:
        (typeof outline === 'object' && !Array.isArray(outline)
          ? outline.label
          : undefined) || text.outlineLabel,
      notFoundTitle: notFound.title || text.notFoundTitle,
      notFoundQuote: notFound.quote || text.notFoundQuote,
      notFoundLinkText: notFound.linkText || text.notFoundLinkText,
    }
  })
}
