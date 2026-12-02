import { reloadPage } from './reloadPage.js'
import { skipWaiting } from './skipWaiting.js'

/**
 * Activate the pending service worker and reload the page after it takes
 * control
 *
 * 激活待生效的 Service Worker，并在其接管页面后重新加载
 *
 * @param registration - The registration of the pending service worker / 待生效的
 *   Service Worker 的注册
 */
export const reloadWithNewSW = (
  registration?: ServiceWorkerRegistration | null,
): void => {
  if (registration && (registration.waiting || registration.installing)) {
    // Reload only after the new service worker has taken control of the page
    navigator.serviceWorker.addEventListener('controllerchange', reloadPage, {
      once: true,
    })

    skipWaiting(registration)
    return
  }

  // Fall back to the plain reload when there is no pending worker to activate
  reloadPage()
}
