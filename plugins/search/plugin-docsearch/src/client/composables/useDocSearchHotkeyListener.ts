// oxlint-disable promise/prefer-await-to-callbacks
import type { DocSearchProps } from '@docsearch/js'
import { isFocusingTextControl, isMacOS, isiPad } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type { ComputedRef } from 'vue'

/**
 * Add hotkey listener, remove it after triggered
 *
 * @param options - DocSearch options / DocSearch 配置项
 * @param callback - Callback function to open search modal / 打开搜索模态框的回调函数
 */
export const useDocSearchHotkeyListener = (
  options: ComputedRef<DocSearchProps>,
  callback: () => void,
): void => {
  const cleanup = useEventListener('keydown', (event) => {
    const { keyboardShortcuts = {} } = options.value
    const triggerByHotKey =
      keyboardShortcuts['Ctrl/Cmd+K'] !== false &&
      event.key === 'k' &&
      (isMacOS() || isiPad() ? event.metaKey : event.ctrlKey)
    const triggeredBySlashKey =
      keyboardShortcuts['/'] !== false &&
      event.key === '/' &&
      // do not steal the slash while the user is typing in a text control
      !isFocusingTextControl(event.target!)

    if (triggerByHotKey || triggeredBySlashKey) {
      event.preventDefault()
      callback()
      cleanup()
    }
  })
}
