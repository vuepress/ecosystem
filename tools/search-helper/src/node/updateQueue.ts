import type { PathStore } from './pathStore.js'

const queues = new WeakMap<PathStore, Promise<unknown>>()

/**
 * Run a dev search update exclusively for a path store.
 *
 * Calls sharing the same path store run one after another in invocation order,
 * so mutations of the index store, path store and temp files never interleave.
 * A failed update does not prevent later ones from running.
 *
 * 按路径存储串行执行开发环境的搜索更新。
 *
 * 共享同一个路径存储的调用会按调用顺序依次执行，因此索引存储、路径存储与临时文件的修改不会交错。失败的更新不会阻止后续更新执行。
 *
 * @param store - Path store of the plugin / 插件的路径存储
 * @param update - Update to run exclusively / 需要独占执行的更新
 * @returns Result of the update / 更新的结果
 */
export const runDevSearchUpdate = <T>(
  store: PathStore,
  update: () => Promise<T>,
): Promise<T> => {
  const previous = queues.get(store) ?? Promise.resolve()
  const result = previous.then(update)
  const tail = result.catch(() => null)

  queues.set(store, tail)
  void tail.then(() => {
    if (queues.get(store) === tail) queues.delete(store)
  })

  return result
}
