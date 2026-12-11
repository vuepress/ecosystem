import { usePreferredDark, useStorage } from '@vueuse/core'
import type { InjectionKey, WritableComputedRef } from 'vue'
import { computed, inject } from 'vue'

import type { AppearanceOptions } from '../../shared/index.js'

/**
 * Symbol of the writable dark mode ref of the theme
 *
 * 主题可写暗色模式引用的 Symbol
 */
export const themeDarkModeSymbol: InjectionKey<WritableComputedRef<boolean>> =
  Symbol('theme-default-dark-mode')

/**
 * Storage key of the colour mode, shared by every VuePress theme
 *
 * 颜色模式的存储键，所有 VuePress 主题共用
 */
export const COLOR_MODE_STORAGE_KEY = 'vuepress-color-scheme'

/**
 * The class that enables the color transition of the theme
 *
 * 启用主题颜色过渡的类名
 */
const THEME_TRANSITION_CLASS = 'vp-theme-transition'

/**
 * The duration of the color transition in milliseconds
 *
 * 颜色过渡的持续时间（毫秒）
 */
const THEME_TRANSITION_DURATION = 300
let transitionTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Enable the color transition for the duration of the appearance switch
 *
 * 在切换外观期间启用颜色过渡
 */
const startThemeTransition = (): void => {
  const { classList } = document.documentElement

  classList.add(THEME_TRANSITION_CLASS)
  clearTimeout(transitionTimer)
  transitionTimer = setTimeout(() => {
    classList.remove(THEME_TRANSITION_CLASS)
  }, THEME_TRANSITION_DURATION)
}

/**
 * Resolve whether the appearance option is fixed, which disables the switch
 *
 * 判断外观配置是否为固定值（此时禁用切换）
 *
 * @param appearance - Appearance option / 外观配置
 * @returns Whether the appearance is fixed / 外观是否为固定值
 */
export const isFixedAppearance = (
  appearance: AppearanceOptions | undefined,
): boolean =>
  appearance === false ||
  appearance === 'force-dark' ||
  appearance === 'force-auto'

/**
 * Create the writable dark mode ref from the `appearance` option
 *
 * 依据 `appearance` 选项创建可写的暗色模式引用
 *
 * The option can be a getter, so that the site-wide `appearance` of the root
 * theme config is applied to the initial value.
 *
 * 选项可以是 getter，从而让根主题配置中站点级的 `appearance` 作用于初始值。
 *
 * @example
 *   import { createDarkModeRef } from '@vuepress/theme-default/client'
 *
 *   const isDarkMode = createDarkModeRef('dark')
 *
 * @param appearance - Appearance option, or a getter of it / 外观配置或其 getter
 * @returns The writable dark mode ref / 可写暗色模式引用
 */
export const createDarkModeRef = (
  appearance:
    | AppearanceOptions
    | undefined
    | (() => AppearanceOptions | undefined),
): WritableComputedRef<boolean> => {
  const getAppearance = (): AppearanceOptions | undefined =>
    typeof appearance === 'function' ? appearance() : appearance
  const isDarkPreferred = usePreferredDark()
  // `true` / object forms mean "auto" unless the object asks for `'dark'` as
  // its initial value, mirroring VitePress' `appearance` semantics
  const initialAppearance = getAppearance()
  const initialValue =
    initialAppearance === 'dark' ||
    (typeof initialAppearance === 'object' &&
      initialAppearance.initialValue === 'dark')
      ? 'dark'
      : typeof initialAppearance === 'object' &&
          initialAppearance.initialValue === 'light'
        ? 'light'
        : 'auto'
  const darkStorage = useStorage(COLOR_MODE_STORAGE_KEY, initialValue)

  return computed({
    get() {
      const currentAppearance = getAppearance()

      if (currentAppearance === false) return false
      if (currentAppearance === 'force-dark') return true
      if (currentAppearance === 'force-auto') return isDarkPreferred.value
      // auto detected from prefers-color-scheme
      if (darkStorage.value === 'auto') return isDarkPreferred.value

      return darkStorage.value === 'dark'
    },
    set(value: boolean) {
      if (isFixedAppearance(getAppearance())) return

      startThemeTransition()

      darkStorage.value =
        value === isDarkPreferred.value ? 'auto' : value ? 'dark' : 'light'
    },
  })
}

/**
 * Inject the dark mode ref of the theme
 *
 * 注入主题的暗色模式引用
 *
 * @example
 *   import { useDarkMode } from '@vuepress/theme-default/client'
 *
 *   const isDarkMode = useDarkMode()
 *
 * @returns Writable dark mode ref / 可写暗色模式引用
 */
export const useDarkMode = (): WritableComputedRef<boolean> => {
  const isDark = inject(themeDarkModeSymbol)

  if (!isDark) throw new Error('useDarkMode() is called without provider.')

  return isDark
}
