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
 * The labels of the root theme options are the defaults of every locale, and a
 * locale can override them.
 *
 * 解析 `@vuepress/plugin-markdown-hint` 的配置项
 *
 * 根级主题配置中的标题文案是所有语言的默认值，语言配置可以覆盖它们。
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

  if (Object.keys(rootLabels).length > 0) locales['/'] = rootLabels

  for (const [key, value] of Object.entries(localeOptions.locales ?? {})) {
    const labels = resolveHintLabels({ ...localeOptions, ...value })

    if (Object.keys(labels).length > 0) locales[key] = labels
  }

  return locales
}
