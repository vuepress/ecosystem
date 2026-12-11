import type { ExactLocaleConfig } from '@vuepress/helper/client'

import type { RedirectPluginLocaleData } from '../shared/index.js'

/**
 * Locale data of the redirect component, keyed by locale path
 *
 * 重定向组件的多语言数据，以语言路径为键
 */
export type RedirectPluginLocaleConfig =
  ExactLocaleConfig<RedirectPluginLocaleData>
