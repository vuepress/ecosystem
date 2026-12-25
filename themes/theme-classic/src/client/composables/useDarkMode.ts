import { darkModeSymbol } from '@vuepress/helper/client'
import { usePreferredDark, useStorage, watchImmediate } from '@vueuse/core'
import type { WritableComputedRef } from 'vue'
import { computed, inject, onMounted, onUnmounted, provide } from 'vue'

import { useData } from '@theme/useData'

/**
 * Ref of the dark mode state
 *
 * 暗色模式状态的引用
 */
export type DarkModeRef = WritableComputedRef<boolean>

const update = (value: boolean): void => {
  // set `class="dark"` on `<html>` element
  const el = globalThis.document.documentElement

  // set `data-theme="light|dark"` on `<html>` element
  el.dataset.theme = value ? 'dark' : 'light'
}

const applyDarkModeToHTML = (isDarkMode: DarkModeRef): void => {
  onMounted(() => {
    watchImmediate(isDarkMode, update)
  })

  onUnmounted(() => {
    update(isDarkMode.value)
  })
}

/**
 * Inject dark mode global computed
 *
 * 注入暗色模式全局计算属性
 *
 * @example
 *   import { useDarkMode } from '@vuepress/theme-classic/client'
 *
 *   const isDarkMode = useDarkMode()
 *
 * @returns Dark mode ref / 暗色模式引用
 */
export const useDarkMode = (): DarkModeRef => {
  const isDarkMode = inject<WritableComputedRef<boolean>>(darkModeSymbol)
  if (!isDarkMode) throw new Error('useDarkMode() is called without provider.')

  return isDarkMode
}

/**
 * Create the dark mode ref and provide it as a global computed in setup
 *
 * 创建暗色模式引用，并在 setup 中作为全局计算属性提供
 *
 * @example
 *   import { setupDarkMode } from '@vuepress/theme-classic/client'
 *
 *   setupDarkMode()
 */
export const setupDarkMode = (): void => {
  const { themeLocale } = useData()
  const isDarkPreferred = usePreferredDark()
  const darkStorage = useStorage(
    'vuepress-color-scheme',
    themeLocale.value.colorMode,
  )

  const isDarkMode = computed<boolean>({
    get() {
      // disable color mode switching
      if (!themeLocale.value.colorModeSwitch)
        return themeLocale.value.colorMode === 'dark'

      // auto detected from prefers-color-scheme
      if (darkStorage.value === 'auto') return isDarkPreferred.value

      // storage value
      return darkStorage.value === 'dark'
    },
    set(val) {
      if (val === isDarkPreferred.value) darkStorage.value = 'auto'
      else darkStorage.value = val ? 'dark' : 'light'
    },
  })
  provide(darkModeSymbol, isDarkMode)

  applyDarkModeToHTML(isDarkMode)
}
