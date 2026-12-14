import type { Page } from 'vuepress/core'
import type { LocaleConfig } from 'vuepress/shared'

import type {
  CopyrightPluginLocaleData,
  CopyrightPluginSharedOptions,
} from '../shared/index.js'

/**
 * Options of `@vuepress/plugin-copyright`
 *
 * `@vuepress/plugin-copyright` 的选项
 */
export interface CopyrightPluginOptions extends CopyrightPluginSharedOptions {
  /**
   * Author getter
   *
   * 作者获取器
   *
   * @param page - Page object / 页面对象
   */
  authorGetter?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    page: Page<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
  ) => string | null

  /**
   * License getter
   *
   * 协议信息获取器
   *
   * @param page - Page object / 页面对象
   */
  licenseGetter?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    page: Page<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
  ) => string | null

  /**
   * Copyright getter
   *
   * 版权信息获取器
   *
   * @param page - Page object / 页面对象
   */
  copyrightGetter?: <
    ExtraPageData extends Record<string, unknown> = Record<string, never>,
    ExtraPageFrontmatter extends Record<string, unknown> = Record<
      string,
      unknown
    >,
    ExtraPageFields extends Record<string, unknown> = Record<string, never>,
  >(
    page: Page<ExtraPageData, ExtraPageFrontmatter, ExtraPageFields>,
  ) => string | null

  /**
   * Locales config for copyright
   *
   * 版权插件的多语言配置
   *
   * @default {}
   */
  locales?: LocaleConfig<CopyrightPluginLocaleData>
}
