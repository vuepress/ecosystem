import type { ComputedRef, InjectionKey, Ref, WritableComputedRef } from 'vue'
import { getCurrentScope, inject, onScopeDispose, readonly, ref } from 'vue'

import { getDarkMode } from '../utils/index.js'

export type DarkModeRef = Ref<boolean>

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
  // Vue does not dispose the component scopes of an SSR render, so counting a
  // subscriber there would leak the count for the lifetime of the process.
  if (typeof document === 'undefined') return

  observe()

  // A consumer outside an effect scope has no lifecycle to unsubscribe from,
  // so it must not keep the observer alive after the scoped consumers unmount.
  if (!getCurrentScope()) return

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
 * @returns Readonly darkmode ref / 只读的暗色模式响应式引用
 */

export const useDarkMode = (): Readonly<Ref<boolean>> => {
  const darkMode = inject(darkModeSymbol, darkmode)

  // The fallback ref is only updated by the observer owned by this module,
  // so only it needs to be observed, and only while some consumer is alive.
  if (darkMode === darkmode) subscribe()

  return readonly(darkMode)
}
