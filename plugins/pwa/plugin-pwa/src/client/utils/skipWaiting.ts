/**
 * Call `skipWaiting()` inside current waiting worker
 *
 * 在当前等待中的 Service Worker 中调用 `skipWaiting()`
 *
 * @param registration - The registration of the service worker you want
 *   activate / 想要激活的 Service Worker 的注册
 */
export const skipWaiting = (registration: ServiceWorkerRegistration): void => {
  // Get the pending worker, which is waiting for activation or still installing
  const worker = registration.waiting ?? registration.installing

  // If there is no pending worker, return directly
  if (!worker) return

  // Post SKIP_WAITING message to the pending worker
  const channel = new MessageChannel()

  worker.postMessage({ type: 'SKIP_WAITING' }, [channel.port2])
}
