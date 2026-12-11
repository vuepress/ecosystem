/**
 * Create a limiter that runs at most `concurrency` tasks at the same time.
 * Additional tasks are queued and started as soon as a slot is free.
 *
 * Tasks must not queue another task through the same limiter, as that can
 * deadlock when the concurrency is 1.
 *
 * 创建一个限制器，同时最多运行 `concurrency` 个任务，多余的任务排队等待空闲槽位。
 *
 * 任务内部不得再通过同一限制器排队任务，否则在并发数为 1 时可能死锁。
 *
 * @example
 *   const limit = createLimiter(2)
 *
 *   await Promise.all(files.map((file) => limit(() => processFile(file))))
 *
 * @param concurrency - Maximum number of concurrently running tasks /
 *   同时运行的最大任务数
 * @returns A function that runs a task under the concurrency limit / 在并发限制下运行任务
 */
export const createLimiter = (
  concurrency: number,
): (<T>(task: () => Promise<T>) => Promise<T>) => {
  const limit = Math.max(
    1,
    Number.isNaN(concurrency) ? 1 : Math.floor(concurrency),
  )
  let activeCount = 0
  const waiting: (() => void)[] = []

  const release = (): void => {
    const resume = waiting.shift()

    if (resume) resume()
    else activeCount -= 1
  }

  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (activeCount < limit) {
      activeCount += 1
    } else {
      await new Promise<void>((resolve) => {
        waiting.push(resolve)
      })
    }

    try {
      return await task()
    } finally {
      release()
    }
  }
}
