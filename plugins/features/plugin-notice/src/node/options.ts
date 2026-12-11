import type { LocaleConfig } from 'vuepress/shared'

import type { NoticeOptions, NoticePluginLocaleData } from '../shared/index.js'

/**
 * Notice plugin options
 *
 * 通知插件选项
 */
export interface NoticePluginOptions {
  /**
   * Notice configuration
   *
   * 通知配置
   */
  config: NoticeOptions[]

  /**
   * Notice locales
   *
   * 通知插件的多语言配置
   *
   * @default {}
   */
  locales?: LocaleConfig<NoticePluginLocaleData>
}
