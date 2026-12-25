import { isString } from 'vuepress/shared'

import type { KeyOptions } from '../../shared/index.js'

/**
 * Check if keyboard event matches any of the provided hotkeys
 *
 * 检查键盘事件是否匹配提供的任何热键
 *
 * A string hotkey matches only when no `ctrl`, `meta` or `alt` modifier is
 * pressed, while `shift` is ignored so characters that require it, such as `?`,
 * still match.
 *
 * 字符串热键仅在不按下 `ctrl`、`meta` 或 `alt` 修饰键时匹配，`shift` 会被忽略， 以便 `?` 等需要 Shift
 * 输入的字符仍可匹配。
 *
 * @example
 *   const matched = isKeyMatched(event, [{ key: 'k', ctrl: true }, 'Escape'])
 *
 * @param event - Keyboard event / 键盘事件
 * @param hotKeys - Array of hotkey configurations / 热键配置数组
 * @returns Whether the event matches any hotkey / 事件是否匹配任何热键
 */
export const isKeyMatched = (
  event: KeyboardEvent,
  hotKeys: (KeyOptions | string)[],
): boolean =>
  hotKeys.some((item) => {
    if (isString(item)) {
      // Shift is intentionally ignored so shifted characters can still match.
      return (
        item === event.key && !event.ctrlKey && !event.metaKey && !event.altKey
      )
    }

    const { key, ctrl = false, shift = false, alt = false, meta = false } = item

    return (
      key === event.key &&
      ctrl === event.ctrlKey &&
      shift === event.shiftKey &&
      alt === event.altKey &&
      meta === event.metaKey
    )
  })
