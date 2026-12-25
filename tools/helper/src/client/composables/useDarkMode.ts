import type { ComputedRef, InjectionKey, Ref, WritableComputedRef } from 'vue'
import { getCurrentScope, inject, onScopeDispose, readonly, ref } from 'vue'

import { getDarkMode } from '../utils/index.js'

/**
 * A reactive reference of the current dark mode state
 *
 * 当前暗色模式状态的响应式引用
 */
export type DarkModeRef = Ref<boolean>

/**
 * The injection key of the dark mode state
 *
 * 暗色模式状态的注入键
 */
export const darkModeSymbol: InjectionKey<
  ComputedRef<boolean> | Ref<boolean> | WritableComputedRef<boolean>
> = Symbol(__VUEPRESS_DEV__ ? 'darkMode' : '')

const darkmode: DarkModeRef = ref(false)

let mutationObserver: MutationObserver | undefined
let subscriberCount = 0

// Create the observer lazily, so importing this module has no document side effect
const observe = (): void => {
  if (mutationObserver || typeof document === 'undefined') return

  darkmode.value = getDarkMode()

  mutationObserver = new MutationObserver(() => {
    darkmode.value = getDarkMode()
  })

  mutationObserver.observe(document.documentElement, {
    attributeFilter: ['data-theme'],
    attributes: true,
  })
}

const unobserve = (): void => {
  mutationObserver?.disconnect()
  mutationObserver = undefined
}

const subscribe = (): void => {
  // During SSR there is no DOM to observe, and Vue never disposes the scope of a
  // server render, so counting a subscriber there would leak the count.
  if (typeof document === 'undefined') return

  // A consumer outside an effect scope has no lifecycle to disconnect from, so
  // observing for it would keep the observer alive forever.
  if (!getCurrentScope()) return

  observe()
  subscriberCount += 1
  onScopeDispose(() => {
    subscriberCount -= 1

    if (subscriberCount === 0) unobserve()
  })
}

/**
 * Get darkmode status
 *
 * 获取暗色模式状态
 *
 * @example
 *   const isDark = useDarkMode()
 *
 * @returns Readonly darkmode ref / 只读的暗色模式响应式引用
 */

export const useDarkMode = (): Readonly<Ref<boolean>> => {
  const darkMode = inject(darkModeSymbol, darkmode)

  // The fallback ref is only updated by the observer owned by this module,
  // so only it needs to be observed, and only while some consumer is alive.
  if (darkMode === darkmode) subscribe()

  return readonly(darkMode)
}
