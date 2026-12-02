import { reloadWithNewSW } from './reloadWithNewSW.js'

/**
 * Force update page content
 *
 * 强制更新页面内容
 */
export const forceUpdate = (): void => {
  void navigator.serviceWorker.getRegistration().then((registration) => {
    // Check whether a valid service worker is active
    if (!registration?.active) return

    // Activate the update that has already been installed or is installing
    if (registration.waiting || registration.installing) {
      reloadWithNewSW(registration)
      return
    }

    registration.addEventListener('updatefound', () => {
      // Activate the new service worker before reloading to get the latest
      // content
      reloadWithNewSW(registration)
    })
  })
}
