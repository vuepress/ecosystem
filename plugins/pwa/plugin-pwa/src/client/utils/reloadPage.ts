let isReloading = false

/**
 * Reload the page, at most once
 *
 * 重新加载页面，最多执行一次
 */
export const reloadPage = (): void => {
  if (isReloading) return

  isReloading = true
  window.location.reload()
}
