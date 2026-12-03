/**
 * Throttle then debounce a function
 *
 * The function runs immediately on the first call, at most once per `delay`
 * milliseconds, and once more `delay` milliseconds after the last call, so it
 * is suitable for resize listeners that need an immediate response and a
 * settled final state.
 *
 * 节流后再防抖
 *
 * 首次调用立即执行，之后每 `delay` 毫秒最多执行一次，并在最后一次调用后的 `delay` 毫秒再执行一次，适合既需要立即响应又需要稳定最终状态的
 * resize 监听。
 *
 * @example
 *   const onResize = throttleAndDebounce(() => layout(), 100)
 *   window.addEventListener('resize', onResize)
 *
 * @param fn - The function to call / 需要调用的函数
 * @param delay - The delay in milliseconds / 延迟，单位毫秒
 * @returns The throttled and debounced function / 节流并防抖后的函数
 */
export const throttleAndDebounce = <T extends (...args: never[]) => void>(
  fn: T,
  delay: number,
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | undefined
  let called = false

  return (...args: Parameters<T>): void => {
    // drop the trailing call of the previous window, so a stale timer can not
    // run with the arguments of an older call
    if (timeout) {
      clearTimeout(timeout)
      timeout = undefined
    }

    if (called) {
      timeout = setTimeout(() => {
        fn(...args)
      }, delay)
    } else {
      fn(...args)
      called = true

      setTimeout(() => {
        called = false
      }, delay)
    }
  }
}
