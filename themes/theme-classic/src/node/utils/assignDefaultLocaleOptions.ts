import type {
  ClassicThemeLocaleData,
  ClassicThemeLocaleOptions,
} from '../../shared/index.js'

/**
 * Default locale options of the classic theme
 *
 * 经典主题的默认语言配置项
 */
export const DEFAULT_LOCALE_OPTIONS: ClassicThemeLocaleOptions = {
  // color mode
  colorMode: 'auto',
  colorModeSwitch: true,

  // navbar
  navbar: [],
  logo: null,
  repo: null,
  selectLanguageText: 'Languages',
  selectLanguageAriaLabel: 'Select language',

  // sidebar
  sidebar: 'heading',
  sidebarDepth: 2,

  // page meta
  editLink: true,
  editLinkText: 'Edit this page',
  lastUpdated: true,
  contributors: true,
  contributorsText: 'Contributors',

  // 404 page messages
  notFound: [
    `There's nothing here.`,
    `How did we get here?`,
    `That's a Four-Oh-Four.`,
    `Looks like we've got some broken links.`,
  ],
  backToHome: 'Take me home',

  // a11y
  openInNewWindow: 'open in new window',
  toggleColorMode: 'toggle color mode',
  toggleSidebar: 'toggle sidebar',
}

/**
 * Default locale data of the classic theme
 *
 * 经典主题的默认语言数据
 */
export const DEFAULT_LOCALE_DATA: ClassicThemeLocaleData = {
  // navbar
  selectLanguageName: 'English',
}

/**
 * Assign the default options and locale data in place
 *
 * 就地补全默认配置项与语言数据
 *
 * @example
 *   import { assignDefaultLocaleOptions } from '@vuepress/theme-classic'
 *
 *   const options = {}
 *
 *   assignDefaultLocaleOptions(options)
 *
 * @param localeOptions - Locale options to fill / 要补全的语言配置项
 */
export const assignDefaultLocaleOptions = (
  localeOptions: ClassicThemeLocaleOptions,
): void => {
  localeOptions.locales ??= {}
  Object.assign(localeOptions, {
    ...DEFAULT_LOCALE_OPTIONS,
    ...localeOptions,
  })
  localeOptions.locales['/'] ??= {}
  Object.assign(localeOptions.locales['/'], {
    ...DEFAULT_LOCALE_DATA,
    ...localeOptions.locales['/'],
  })
}
