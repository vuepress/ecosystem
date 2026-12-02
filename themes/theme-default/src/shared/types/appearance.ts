import type { UseDarkOptions } from '@vueuse/core'

/**
 * Appearance option of the theme
 *
 * 主题外观选项
 */
export type AppearanceOptions =
  | boolean
  | 'dark'
  | 'force-dark'
  | 'force-auto'
  | (UseDarkOptions & { initialValue?: 'dark' | 'light' })
