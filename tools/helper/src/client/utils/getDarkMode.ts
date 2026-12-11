/**
 * Get darkmode status from DOM
 *
 * 从 DOM 获取暗色模式状态
 *
 * @example
 *   const isDark = getDarkMode()
 *
 * @returns Darkmode status / 暗色模式状态
 */
export const getDarkMode = (): boolean =>
  document.documentElement.dataset.theme === 'dark'
