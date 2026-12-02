import type { DeepRequired } from '@vuepress/helper/shared'
import type { DocSearchOptions } from 'meilisearch-docsearch'
import type { LocaleConfig } from 'vuepress/shared'

/**
 * Translations of the MeiliSearch search box
 *
 * MeiliSearch 搜索框的翻译
 */
export type MeiliSearchLocaleData = DeepRequired<
  Exclude<DocSearchOptions['translations'], undefined>
>

/**
 * MeiliSearch options that can be overridden for a locale
 *
 * 可为特定语言环境覆盖的 MeiliSearch 选项
 */
export type MeiliSearchDocSearchLocaleOptions = Omit<
  DocSearchOptions,
  'container' | 'environment'
>

/**
 * Resolved MeiliSearch options of a locale
 *
 * 已解析的语言环境 MeiliSearch 选项
 *
 * The translations are merged with the built-in translations of the locale.
 *
 * 翻译会与该语言环境的内置翻译合并。
 */
export type MeiliSearchLocaleOptions = MeiliSearchDocSearchLocaleOptions & {
  translations: MeiliSearchLocaleData
}

/**
 * MeiliSearch plugin options
 *
 * MeiliSearch 插件选项
 */
export interface MeiliSearchOptions extends MeiliSearchDocSearchLocaleOptions {
  /**
   * Locale options, merged with the root options for the current locale
   *
   * 语言环境选项，当前语言环境会与根选项合并
   *
   * @default {}
   */
  locales?: LocaleConfig<MeiliSearchDocSearchLocaleOptions>
}
