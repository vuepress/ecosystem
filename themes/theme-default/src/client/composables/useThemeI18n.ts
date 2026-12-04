import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { computed, type ComputedRef } from 'vue'
import { useSiteLocaleData } from 'vuepress/client'

import type { ThemeConfig } from '../../shared/index.js'
import type { ThemeI18n } from '../../shared/locales.js'
import { useThemePageFrontmatter } from './useThemePageData.js'

/**
 * I18n of the theme injected by the theme at build time
 *
 * 主题在构建期注入的文案
 *
 * Only the languages of the site locales are resolved and injected, so a site
 * never bundles the translations of the languages it does not use. It is
 * `undefined` outside a VuePress build, e.g. in a unit test that does not stub
 * the define.
 *
 * 只解析并注入站点语言所使用到的语言，因此站点不会打包未使用语言的翻译。在 VuePress 构建之外（例如未伪造该 define 的单元测试）它是
 * `undefined`。
 */
declare const __THEME_I18NS__: Record<string, ThemeI18n> | undefined

/**
 * Resolve the i18n injected at build time for a language
 *
 * 解析构建期注入的某个语言的文案
 *
 * English, then the first injected language, is used as the fallback, so the
 * result is never `undefined`.
 *
 * 依次以英文、第一个注入的语言作为回退，因此结果不会为 `undefined`。
 *
 * @param lang - Language of the site locale / 站点语言的语言代码
 * @returns I18n injected at build time / 构建期注入的文案
 */
const resolveInjectedI18n = (lang: string): ThemeI18n => {
  const injected = typeof __THEME_I18NS__ === 'object' ? __THEME_I18NS__ : {}

  return (
    injected[lang] ??
    injected['en-US'] ??
    Object.values(injected)[0] ??
    // The define hook injects the languages of the site locales, this only
    // keeps a build that misses the define from crashing.
    ({} as ThemeI18n)
  )
}

/**
 * Resolve the label of an outline config
 *
 * 解析大纲配置的标签
 *
 * @param outline - Outline config / 大纲配置
 * @returns The outline label / 大纲标签
 */
const resolveOutlineLabel = (
  outline: ThemeConfig['outline'],
): string | undefined => {
  if (!outline || typeof outline !== 'object' || Array.isArray(outline))
    return undefined

  return outline.label
}

/**
 * Resolve the texts of the theme for the current site locale
 *
 * 解析主题在当前站点语言下的文案
 *
 * A text set by the theme options takes precedence over the built-in
 * translation of the language of the current site locale, and an empty value
 * falls back to the translation.
 *
 * 主题选项设置的文案优先于当前站点语言的内置翻译，空值回退到内置翻译。
 *
 * @returns The resolved texts / 解析后的文案
 */
export const useThemeI18n = () => {
  const theme = useThemeLocaleData<ThemeConfig>()
  const siteLocale = useSiteLocaleData()

  return computed<ThemeI18n>(() => {
    const i18n = resolveInjectedI18n(siteLocale.value.lang)
    const themeData = theme.value
    const { docFooter, editLink, lastUpdated, notFound, outline } = themeData
    // Every field is listed so that a new text breaks the types until it is
    // wired to its theme option.
    const overrides: Record<keyof ThemeI18n, string | undefined> = {
      darkModeSwitchLabel: themeData.darkModeSwitchLabel,
      lightModeSwitchTitle: themeData.lightModeSwitchTitle,
      darkModeSwitchTitle: themeData.darkModeSwitchTitle,
      sidebarMenuLabel: themeData.sidebarMenuLabel,
      returnToTopLabel: themeData.returnToTopLabel,
      langMenuLabel: themeData.langMenuLabel,
      navMenuLabel: themeData.navMenuLabel,
      sidebarNavLabel: themeData.sidebarNavLabel,
      pagerLabel: themeData.pagerLabel,
      mobileMenuLabel: themeData.mobileMenuLabel,
      extraMenuLabel: themeData.extraMenuLabel,
      skipToContentLabel: themeData.skipToContentLabel,
      editLinkText: typeof editLink === 'object' ? editLink.text : undefined,
      lastUpdatedText:
        typeof lastUpdated === 'object' ? lastUpdated.text : undefined,
      contributorsText: themeData.contributorsText,
      docFooterPrev:
        typeof docFooter?.prev === 'string' ? docFooter.prev : undefined,
      docFooterNext:
        typeof docFooter?.next === 'string' ? docFooter.next : undefined,
      outlineLabel: resolveOutlineLabel(outline),
      notFoundTitle: notFound?.title,
      notFoundQuote: notFound?.quote,
      notFoundLinkText: notFound?.linkText,
    }

    return {
      ...i18n,
      // Empty values are dropped so that the built-in translation is used.
      ...Object.fromEntries(
        Object.entries(overrides).filter(([, value]) => value),
      ),
    }
  })
}

/**
 * Resolve the outline label of the current page
 *
 * 解析当前页面的大纲标签
 *
 * The label set by the page frontmatter takes precedence over the theme options
 * and the built-in translation.
 *
 * 页面 frontmatter 设置的标签优先于主题选项与内置翻译。
 *
 * @returns The outline label / 大纲标签
 */
export const useOutlineLabel = (): ComputedRef<string> => {
  const frontmatter = useThemePageFrontmatter()
  const i18n = useThemeI18n()

  return computed(
    () =>
      resolveOutlineLabel(frontmatter.value.outline) ?? i18n.value.outlineLabel,
  )
}
