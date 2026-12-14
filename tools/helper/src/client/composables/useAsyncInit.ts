import type { MaybeRefOrGetter, Ref } from 'vue'
import { onUnmounted, readonly, ref, toValue } from 'vue'

/**
 * Context of one async initialization
 *
 * 单次异步初始化的上下文
 */
export interface AsyncInitContext {
  /**
   * Signal aborted when this initialization is superseded or the component is
   * unmounted
   *
   * 当本次初始化被取代或组件卸载时会中止的信号
   */
  signal: AbortSignal

  /**
   * Whether this initialization is still the latest one and the component is
   * mounted
   *
   * 本次初始化是否仍是最新一次且组件尚未卸载
   */
  isCurrent: () => boolean

  /**
   * Mark the initialization as loaded before the setup finishes, for content
   * that must be visible before the setup completes
   *
   * 在初始化结束前标记为已加载，用于必须在初始化完成前可见的内容
   */
  markLoaded: () => void

  /**
   * Register a cleanup that runs when this initialization is superseded or the
   * component is unmounted. Register a resource as soon as it is created, so
   * that it can be released even while an `await` inside the setup is pending.
   *
   * 注册在本次初始化被取代或组件卸载时执行的清理函数。资源创建后应立即注册，以便即使在 `setup` 内的 `await` 尚未完成时也能将其释放。
   */
  onCleanup: (cleanup: () => void) => void
}

/**
 * Options of `useAsyncInit()`
 *
 * `useAsyncInit()` 的选项
 */
export interface AsyncInitOptions<Value> {
  /**
   * Delay in milliseconds before the setup runs. The value is read when an
   * initialization starts, and the load runs in parallel with the delay.
   *
   * 执行初始化前的延迟（毫秒）。该值在初始化开始时读取，加载与延迟并行执行。
   *
   * @default 0
   */
  delay?: MaybeRefOrGetter<number | undefined>

  /**
   * Load the value the setup needs, such as a dynamically imported module. The
   * signal is aborted when the initialization is superseded or the component is
   * unmounted. Omit it when the setup does not need to load anything.
   *
   * 加载初始化所需的值，例如动态导入的模块。当本次初始化被取代或组件卸载时，信号会被中止。 当副作用不需要加载任何内容时可以省略。
   *
   * @param signal - Abort signal of this initialization / 本次初始化的中止信号
   * @returns The loaded value / 加载得到的值
   */
  load?: (signal: AbortSignal) => Promise<Value>

  /**
   * Run the side effects with the loaded value. It may return a cleanup, or
   * register one with `onCleanup()` when the resource is created before an
   * `await`. Cleanups run when the initialization is superseded, the component
   * is unmounted, or the setup throws.
   *
   * 使用加载得到的值执行副作用。它可以返回清理函数，也可以在资源创建后通过 `onCleanup()` 注册。清理会在本次初始化被取代、组件卸载或
   * `setup` 抛出异常时执行。
   *
   * @param value - The loaded value, `undefined` when the load is omitted /
   *   加载得到的值，省略加载时为 `undefined`
   * @param context - Context of this initialization / 本次初始化的上下文
   * @returns A cleanup function, if any / 清理函数（如果存在）
   */
  setup: (
    value: Value,
    context: AsyncInitContext,
  ) => (() => void) | void | Promise<(() => void) | void>

  /**
   * Handle an error thrown by the load or the setup of the latest
   * initialization. Errors from a superseded initialization and from an
   * unmounted component are discarded.
   *
   * 处理最新一次初始化的加载或副作用抛出的错误。已被取代的初始化以及已卸载组件的错误会被丢弃。
   *
   * @default undefined
   * @param error - The thrown error / 抛出的错误
   */
  onError?: (error: unknown) => void
}

/**
 * Async initialization state returned by `useAsyncInit()`
 *
 * `useAsyncInit()` 返回的异步初始化状态
 */
export interface AsyncInitInstance {
  /**
   * Whether the latest initialization has finished or has been marked as
   * loaded. It is cleared when the latest initialization fails.
   *
   * 最新一次初始化是否已完成或被标记为已加载。最新一次初始化失败时会被清除。
   */
  loaded: Readonly<Ref<boolean>>

  /**
   * Start an initialization, aborting and cleaning up the previous one
   *
   * 开始一次初始化，并中止、清理上一次初始化
   *
   * @returns A promise resolved when this initialization settles, which never
   *   rejects because errors are reported through `onError` / 本次初始化结束时解析的
   *   Promise，由于错误通过 `onError` 报告，它不会 reject
   */
  run: () => Promise<void>

  /**
   * Abort the in-flight initialization and clean up the current result
   *
   * 中止进行中的初始化并清理当前结果
   */
  dispose: () => void
}

/**
 * Wait for a delay, resolving early when the signal is aborted
 *
 * 等待一段时间，信号中止时提前解析
 *
 * @param ms - Delay in milliseconds / 延迟时间（毫秒）
 * @param signal - Signal that cancels the wait / 取消等待的信号
 * @returns A promise resolved when the delay ends or is cancelled / 延迟结束或取消时解析的
 *   Promise
 */
const waitForDelay = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise<void>((resolve) => {
    if (ms <= 0) {
      resolve()

      return
    }

    const timer = setTimeout(resolve, ms)

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
  })

/**
 * Guard an async initialization against superseded runs and unmounts
 *
 * Every `run()` aborts and cleans up the previous initialization, so only the
 * latest run reaches its setup. The cleanup of a run is idempotent, runs before
 * the next load, and also runs once on unmount. No setup or result callback
 * runs after unmount, and errors of a stale run are discarded instead of
 * becoming unhandled rejections, while a cleanup failure is still reported to
 * `onError`.
 *
 * 保护异步初始化不受已取代的运行与组件卸载影响
 *
 * 每次 `run()` 都会中止并清理上一次初始化，因此只有最新一次运行会执行副作用。每次运行的清理是幂等的，
 * 会在下一次加载前执行，并在卸载时执行一次。组件卸载后不会再执行副作用或结果回调，过期运行的错误会被丢弃而不是成为未处理的
 * rejection，而清理失败仍会报告给 `onError`。
 *
 * @example
 *   const state = useAsyncInit({
 *     load: async () => import('./module.js'),
 *     setup: (module) => {
 *       console.log(module)
 *     },
 *   })
 *
 * @param options - Initialization options / 初始化选项
 * @returns Async initialization state / 异步初始化状态
 */
export const useAsyncInit = <Value = void>({
  delay = 0,
  load,
  setup,
  onError,
}: AsyncInitOptions<Value>): AsyncInitInstance => {
  const loaded = ref(false)
  const cleanups: (() => void)[] = []

  let latestRunId = 0
  let isUnmounted = false
  let controller: AbortController | null = null

  const reportError = (error: unknown): void => {
    try {
      onError?.(error)
    } catch {
      // An error in the error handler must not reject the initialization
    }
  }

  const runCleanup = (cleanup: () => void): void => {
    try {
      cleanup()
    } catch (err) {
      reportError(err)
    }
  }

  const runCleanups = (): void => {
    // Cleanups run in reverse creation order, and one failing cleanup must not
    // prevent the others from running
    for (const cleanup of cleanups.splice(0).reverse()) runCleanup(cleanup)
  }

  const dispose = (): void => {
    latestRunId += 1
    controller?.abort()
    controller = null
    runCleanups()
  }

  const run = async (): Promise<void> => {
    if (__VUEPRESS_SSR__ || isUnmounted) return

    dispose()

    const runId = latestRunId
    const currentController = new AbortController()
    const { signal } = currentController

    controller = currentController

    const isCurrent = (): boolean => !isUnmounted && runId === latestRunId

    const markLoaded = (): void => {
      if (isCurrent()) loaded.value = true
    }

    const onCleanup = (cleanup: () => void): void => {
      if (isCurrent()) cleanups.push(cleanup)
      // The run was superseded while the setup was still running, so the
      // resource it just created has to be released immediately
      else runCleanup(cleanup)
    }

    try {
      let value: Value | undefined
      const delayMs = toValue(delay) ?? 0

      if (load) {
        const [loadedValue] = await Promise.all([
          load(signal),
          waitForDelay(delayMs, signal),
        ])

        value = loadedValue

        // The run may have been superseded or unmounted while loading
        if (!isCurrent()) return
      } else if (delayMs > 0) {
        await waitForDelay(delayMs, signal)

        if (!isCurrent()) return
      }

      const cleanup = await setup(value as Value, {
        signal,
        isCurrent,
        markLoaded,
        onCleanup,
      })

      if (typeof cleanup === 'function') {
        if (isCurrent()) cleanups.push(cleanup)
        // The run was superseded while the setup was still running
        else runCleanup(cleanup)
      }

      if (isCurrent()) loaded.value = true
    } catch (err) {
      // A superseded or unmounted run must not report errors or reject
      if (!isCurrent()) return

      runCleanups()
      loaded.value = false
      reportError(err)
    }
  }

  onUnmounted(() => {
    isUnmounted = true
    dispose()
  })

  return {
    loaded: readonly(loaded),
    run,
    dispose,
  }
}
