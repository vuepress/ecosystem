import type { SearchWorker } from './createSearchWorker.js'
import { createSearchWorker } from './createSearchWorker.js'

/**
 * A search worker shared by the search composables
 *
 * 由搜索组合式函数共享的搜索工作线程
 *
 * `terminate` is not exposed, use `terminateSearchWorker` instead so that the
 * shared instance stays consistent.
 *
 * 不暴露 `terminate`，请改用 `terminateSearchWorker`，以保证共享实例的状态一致。
 */
export type SharedSearchWorker = Omit<SearchWorker, 'terminate'>

let sharedWorker: SearchWorker | null = null

/**
 * Get the shared search worker, creating it on first use
 *
 * 获取共享的搜索工作线程，首次使用时才会创建
 *
 * Creating a worker downloads and parses the whole search index, so it is
 * deferred until the user actually needs it. Every consumer shares the same
 * instance, and a crashed worker is dropped so that the next call creates a
 * fresh one.
 *
 * 创建工作线程会下载并解析整份搜索索引，因此延迟到用户真正需要时才创建。所有调用方共享同一个实例，工作线程崩溃后会被丢弃，下一次调用会创建新的实例。
 *
 * @example
 *   const worker = getSearchWorker()
 *   const suggestions = await worker.suggest('vue')
 *
 * @returns The shared search worker / 共享的搜索工作线程
 */
export const getSearchWorker = (): SharedSearchWorker => {
  if (!sharedWorker) {
    const worker: SearchWorker = createSearchWorker(() => {
      // A crashed worker never answers again, so it must not be reused
      if (sharedWorker === worker) sharedWorker = null
      worker.terminate()
    })

    sharedWorker = worker
  }

  return sharedWorker
}

/**
 * Terminate the shared search worker and reset it
 *
 * 终止共享的搜索工作线程并重置
 *
 * The next `getSearchWorker` call creates a new worker.
 *
 * 下一次调用 `getSearchWorker` 时会创建新的工作线程。
 */
export const terminateSearchWorker = (): void => {
  const worker = sharedWorker

  sharedWorker = null
  worker?.terminate()
}
