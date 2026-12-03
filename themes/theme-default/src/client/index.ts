import './styles/fonts.css'

export * from './theme.js'
export { default } from './theme.js'

export {
  usePageIsNotFound,
  usePageLastUpdated,
  usePageRelativePath,
  usePageType,
  useThemePageData,
  useThemePageFrontmatter,
} from './composables/index.js'
export type * from './composables/useThemePageData.js'
export {
  COLOR_MODE_STORAGE_KEY,
  createDarkModeRef,
  themeDarkModeSymbol,
  useDarkMode,
} from './composables/index.js'
export { useRuntimeBase } from './composables/index.js'
export { useThemeLocalePath, useThemeLocales } from './composables/index.js'
export type { ThemeLocale } from './composables/index.js'
export {
  useThemeData,
  useThemeLocaleData,
} from '@vuepress/plugin-theme-data/client'
export type {
  AppearanceOptions,
  ThemeConfig,
  ThemeContributor,
  ThemeGlobalConfig,
  ThemeLayout,
  ThemeLocaleConfig,
  ThemePageData,
  ThemePluginsOptions,
} from '../shared/index.js'
