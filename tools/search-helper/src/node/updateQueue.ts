/**
 * A queue that runs asynchronous update tasks one at a time.
 *
 * 按顺序逐个执行异步更新任务的队列。
 */
export interface UpdateQueue {
  /**
   * Run a task after every previously enqueued task has settled.
   *
   * A rejected task rejects its own promise only; later tasks still run in
   * order, so an error can not block future updates.
   *
   * 等所有先前入队的任务完成后运行该任务。
   *
   * 被拒绝的任务只会使自身的 Promise 被拒绝，后续任务仍会按顺序运行，因此错误不会阻塞未来的更新。
   *
   * @param task - Task to run / 要运行的任务
   * @returns Promise of the task result / 任务结果的 Promise
   */
  run: <T>(task: () => Promise<T> | T) => Promise<T>
}

/**
 * Create a queue for serializing incremental search index updates.
 *
 * Every plugin instance owns its queue, so updates of one plugin are executed
 * in the order they were triggered without delaying another plugin.
 *
 * 创建用于串行执行增量搜索索引更新的队列。
 *
 * 每个插件实例拥有自己的队列，因此同一插件的更新按触发顺序执行，且不会阻塞其他插件。
 *
 * @returns Update queue / 更新队列
 */
export const createUpdateQueue = (): UpdateQueue => {
  let tail: Promise<unknown> = Promise.resolve()

  return {
    run: <T>(task: () => Promise<T> | T): Promise<T> => {
      const previous = tail
      const result = (async (): Promise<T> => {
        try {
          await previous
        } catch {
          // A previous failure was already exposed to its own caller
        }

        return task()
      })()

      // Keep the chain fulfilled so that a rejected task does not wedge the
      // queue, while `result` still exposes the rejection to its caller
      tail = result.catch(() => {
        // The rejection is exposed through `result`
      })

      return result
    },
  }
}
