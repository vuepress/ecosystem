import { resolveLocalePath } from 'vuepress/shared'

import type { AppearanceOptions, ThemeConfig } from '../shared/index.js'

/**
 * The appearance value embedded in the head script
 *
 * 内联脚本中携带的外观值
 */
export type TemplateAppearance =
  | 'light'
  | 'dark'
  | 'auto'
  | 'force-light'
  | 'force-dark'
  | 'force-auto'

/**
 * Map the appearance option to the value embedded in the head script
 *
 * The script runs before the first paint, so the page does not wait for the
 * client-side hydration.
 *
 * 将外观配置映射为内联脚本中携带的值
 *
 * 脚本在首屏渲染前执行，因此页面不必等待客户端 hydration。
 *
 * @param appearance - Appearance option / 外观配置
 * @returns The appearance value of the script / 脚本中的外观值
 */
export const resolveTemplateAppearance = (
  appearance: AppearanceOptions | undefined,
): TemplateAppearance => {
  if (appearance === false) return 'force-light'
  if (appearance === 'dark') return 'dark'
  if (appearance === 'force-dark') return 'force-dark'
  if (appearance === 'force-auto') return 'force-auto'
  if (typeof appearance === 'object' && appearance.initialValue)
    return appearance.initialValue

  return 'auto'
}

/**
 * Resolve the appearance option of a page
 *
 * The locale of the page wins over the theme options, so a page of a locale
 * that sets `appearance` is painted with it before the hydration.
 *
 * 解析页面的外观配置
 *
 * 页面所属语言的配置优先于主题配置，因此设置了 `appearance` 的语言在 hydration 之前就会按它渲染。
 *
 * @param themeData - Theme data / 主题数据
 * @param pagePath - Path of the page / 页面路径
 * @returns The appearance option of the page / 页面的外观配置
 */
export const resolvePageAppearance = (
  themeData: ThemeConfig,
  pagePath: string,
): AppearanceOptions | undefined => {
  const { appearance, locales } = themeData

  if (!locales) return appearance

  const localePath = resolveLocalePath(locales, pagePath)

  return locales[localePath]?.appearance ?? appearance
}

/**
 * Create the inline script that resolves the theme before the first paint
 *
 * The script is injected into the head of every built page, so the appearance
 * of the page locale is applied instead of the root one. Unless the appearance
 * is fixed, the stored preference and the system preference still decide the
 * final theme, the appearance option only provides the fallback.
 *
 * 创建在首屏渲染前解析主题的内联脚本
 *
 * 脚本会注入每个构建页面的
 * head，因此应用的是页面所属语言的外观，而不是根配置的外观。除非外观被固定，否则最终主题仍由用户存储的偏好与系统偏好决定，外观配置只提供回退值。
 *
 * @param appearance - Appearance option / 外观配置
 * @returns The inline script / 内联脚本
 */
export const createAppearanceScript = (
  appearance: AppearanceOptions | undefined,
): string => {
  const value = resolveTemplateAppearance(appearance)

  return `;(() => {
  const root = document.documentElement
  // the appearance of the page locale is injected at build time, so the very
  // first paint follows it instead of only the browser and the storage
  const appearance = ${JSON.stringify(value)}
  const prefersDark = window.matchMedia(
    '(prefers-color-scheme: dark)',
  ).matches
  let isDark = false

  if (appearance === 'force-dark') {
    isDark = true
  } else if (appearance === 'force-light') {
    isDark = false
  } else if (appearance === 'force-auto') {
    isDark = prefersDark
  } else {
    // \`light\` and \`dark\` only set the initial value, the stored preference
    // still wins
    const fallback = appearance === 'light' || appearance === 'dark'
      ? appearance
      : 'auto'
    const preference =
      localStorage.getItem('vuepress-color-scheme') || fallback

    isDark = preference === 'auto' ? prefersDark : preference === 'dark'
  }

  root.dataset.appearance = appearance
  root.dataset.theme = isDark ? 'dark' : 'light'
})()`
}
