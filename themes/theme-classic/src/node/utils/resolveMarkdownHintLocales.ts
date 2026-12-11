import type { MarkdownHintPluginLocaleData } from '@vuepress/plugin-markdown-hint'
import type { LocaleConfig } from 'vuepress/shared'

import type {
  ClassicThemeData,
  ClassicThemeLocaleData,
} from '../../shared/index.js'

/**
 * Pick the hint container labels from a locale config
 *
 * 从语言配置中提取提示容器的标题文案
 *
 * @param localeData - Locale data / 语言配置
 * @returns The labels of the containers / 容器的标题文案
 */
const resolveHintLabels = (
  localeData: ClassicThemeLocaleData,
): Partial<MarkdownHintPluginLocaleData> => {
  const labels: Partial<MarkdownHintPluginLocaleData> = {}

  if (localeData.tip) labels.tip = localeData.tip
  if (localeData.warning) labels.warning = localeData.warning
  if (localeData.danger) labels.caution = localeData.danger
  if (localeData.important) labels.important = localeData.important
  if (localeData.note) labels.note = localeData.note

  return labels
}

/**
 * Resolve options for `@vuepress/plugin-markdown-hint`
 *
 * The labels are localized text rather than structural config, so the labels of
 * the root theme options are only applied to the root locale. A locale only
 * uses the labels that it declares itself, and falls back to the built-in
 * labels of the plugin otherwise.
 *
 * 解析 `@vuepress/plugin-markdown-hint` 的配置项
 *
 * 标题文案是面向用户的本地化文案，而不是结构配置，因此根级主题配置中的文案只用于根语言。语言配置只使用它自己声明的文案，其余情况使用插件内置的本地化文案。
 *
 * @example
 *   import { resolveMarkdownHintLocales } from '@vuepress/theme-classic'
 *
 *   const locales = resolveMarkdownHintLocales({
 *     tip: 'TIP',
 *     locales: { '/zh/': { tip: '提示' } },
 *   })
 *
 * @param localeOptions - Locales config from theme options / 主题配置中的语言配置
 * @returns Locales config for `@vuepress/plugin-markdown-hint` /
 *   `@vuepress/plugin-markdown-hint` 的语言配置
 */
export const resolveMarkdownHintLocales = (
  localeOptions: ClassicThemeData,
): LocaleConfig<MarkdownHintPluginLocaleData> => {
  const rootLabels = resolveHintLabels(localeOptions)
  const locales: LocaleConfig<MarkdownHintPluginLocaleData> = {}

  // The root labels apply to the root locale only. They must not be inherited
  // by the other locales, which use the built-in labels of the plugin instead.
  if (Object.keys(rootLabels).length > 0) locales['/'] = rootLabels

  for (const [key, value] of Object.entries(localeOptions.locales ?? {})) {
    const labels = resolveHintLabels(value)

    if (Object.keys(labels).length > 0) locales[key] = labels
  }

  return locales
}
