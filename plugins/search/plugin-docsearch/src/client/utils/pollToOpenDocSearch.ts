const POLL_INTERVAL = 16
const MAX_POLL_ATTEMPTS = 100

/**
 * Options for polling the DocSearch modal
 *
 * DocSearch 模态框轮询配置
 */
export interface PollToOpenDocSearchOptions {
  /**
   * Interval between two attempts in milliseconds
   *
   * 两次尝试之间的间隔，单位为毫秒
   *
   * @default 16
   */
  interval?: number
  /**
   * Maximum number of synthetic keydown events to dispatch
   *
   * 最多派发的合成 keydown 事件数量
   *
   * @default 100
   */
  maxAttempts?: number
}

/**
 * Programmatically open the DocSearch modal by dispatching synthetic keydown
 * events
 *
 * The polling stops when the modal appears or the attempt limit is reached.
 *
 * 通过派发合成的 keydown 事件以程序化方式打开 DocSearch 模态框
 *
 * 当模态框出现或达到尝试上限时，轮询会停止。
 *
 * @param options - Polling options / 轮询配置
 * @returns A function to stop polling / 停止轮询的函数
 */
export const pollToOpenDocSearch = ({
  interval = POLL_INTERVAL,
  maxAttempts = MAX_POLL_ATTEMPTS,
}: PollToOpenDocSearchOptions = {}): (() => void) => {
  let attempts = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let stopped = false

  const stop = (): void => {
    stopped = true

    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const poll = (): void => {
    if (stopped) return

    // the modal is already open
    if (document.querySelector('.DocSearch-Modal')) {
      stop()

      return
    }

    // stop after the attempt limit is reached
    if (attempts >= maxAttempts) {
      stop()

      return
    }

    attempts += 1

    const event = new Event('keydown') as {
      -readonly [Key in keyof KeyboardEvent]: KeyboardEvent[Key]
    }

    event.key = 'k'
    event.metaKey = true
    window.dispatchEvent(event)

    timer = setTimeout(poll, interval)
  }

  poll()

  return stop
}
