import { getSearchClientConfig } from '../define.js'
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
let idleTimer: ReturnType<typeof setTimeout> | null = null

// Browsers fire a timer immediately when its delay exceeds this value, so a
// longer idle timeout must be treated as "never terminate" instead of being
// scheduled. `Infinity` is injected to the client as `Number.MAX_SAFE_INTEGER`,
// because `define` values are JSON serialized.
const MAX_TIMER_DELAY = 2_147_483_647

// Fallback for a search plugin that does not provide the option
const DEFAULT_WORKER_IDLE_TIMEOUT = 60_000

/**
 * Cancel a pending termination of the shared search worker
 *
 * 取消共享搜索工作线程待执行的终止
 *
 * @example
 *   import { cancelWorkerIdleTermination } from '@vuepress/search-helper/client'
 *
 *   cancelWorkerIdleTermination()
 */
export const cancelWorkerIdleTermination = (): void => {
  if (idleTimer == null) return

  clearTimeout(idleTimer)
  idleTimer = null
}

/**
 * Terminate the shared search worker and reset it
 *
 * 终止共享的搜索工作线程并重置
 *
 * The next `getSearchWorker` call creates a new worker, and a pending idle
 * termination is canceled.
 *
 * 下一次调用 `getSearchWorker` 时会创建新的工作线程，待执行的空闲终止会被取消。
 *
 * @example
 *   import { terminateSearchWorker } from '@vuepress/search-helper/client'
 *
 *   terminateSearchWorker()
 */
export const terminateSearchWorker = (): void => {
  cancelWorkerIdleTermination()

  const worker = sharedWorker

  sharedWorker = null
  worker?.terminate()
}

/**
 * Terminate the shared search worker after the search modal has been closed for
 * a while
 *
 * A pending timer is replaced. `0` terminates the worker immediately, a
 * positive value waits until the search modal has been closed for that many
 * milliseconds, and a value above the maximum timer delay (which is how
 * `Infinity` is injected on the client entry) keeps the worker alive forever.
 *
 * 搜索弹窗关闭一段时间后终止共享搜索工作线程
 *
 * 待执行的计时器会被替换。`0` 表示立即终止工作线程，正数表示等待搜索弹窗关闭相应毫秒数，超过计时器最大延时的值（`Infinity`
 * 在客户端入口中以此形式注入）表示工作线程永不终止。
 *
 * @example
 *   import { scheduleWorkerIdleTermination } from '@vuepress/search-helper/client'
 *
 *   scheduleWorkerIdleTermination(5_000)
 *   scheduleWorkerIdleTermination(0) // terminates the worker immediately
 *
 * @param timeout - Idle timeout in milliseconds / 空闲超时（毫秒）
 */
export const scheduleWorkerIdleTermination = (
  timeout: number = getSearchClientConfig().options.workerIdleTimeout ??
    DEFAULT_WORKER_IDLE_TIMEOUT,
): void => {
  cancelWorkerIdleTermination()

  // Nothing to terminate: the worker is created when it is really needed
  if (!sharedWorker) return

  if (!Number.isFinite(timeout) || timeout > MAX_TIMER_DELAY) return

  if (timeout <= 0) {
    terminateSearchWorker()
    return
  }

  idleTimer = setTimeout(() => {
    idleTimer = null
    terminateSearchWorker()
  }, timeout)
}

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
