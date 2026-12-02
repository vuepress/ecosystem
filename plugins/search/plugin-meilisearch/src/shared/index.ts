import type { DeepRequired } from '@vuepress/helper/shared'
import type { DocSearchOptions } from 'meilisearch-docsearch'
import type { LocaleConfig } from 'vuepress/shared'

/**
 * Complete translations of the MeiliSearch search box
 *
 * MeiliSearch 搜索框的完整翻译
 */
export type MeiliSearchLocaleData = DeepRequired<
  Exclude<DocSearchOptions['translations'], undefined>
>

/**
 * Translations of the MeiliSearch search box that can be overridden for a
 * locale
 *
 * 可为特定语言环境覆盖的 MeiliSearch 搜索框翻译
 */
export type MeiliSearchLocaleTranslations = Exclude<
  DocSearchOptions['translations'],
  undefined
>

/**
 * MeiliSearch options shared by the search instance
 *
 * MeiliSearch 搜索实例共享的选项
 */
export type MeiliSearchDocSearchOptions = Omit<
  DocSearchOptions,
  'container' | 'environment'
>

/**
 * MeiliSearch plugin options
 *
 * MeiliSearch 插件选项
 */
export interface MeiliSearchOptions extends MeiliSearchDocSearchOptions {
  /**
   * Translations of different locales
   *
   * 不同语言环境的翻译
   *
   * The search instance is shared and configured by the root options. Only
   * translations can be overridden for a specific locale path.
   *
   * 搜索实例是共享的，由根选项配置。只有翻译可以针对特定语言路径进行覆盖。
   *
   * @default {}
   */
  locales?: LocaleConfig<MeiliSearchLocaleTranslations>
}
