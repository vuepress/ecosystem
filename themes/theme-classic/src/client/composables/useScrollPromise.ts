/**
 * A shared promise that resolves when the router scroll behavior is done
 *
 * 一个共享的 promise，在路由滚动行为完成时 resolve
 */
export interface ScrollPromise {
  /** Return the pending scroll promise / 返回等待中的滚动 promise */
  wait: () => Promise<void> | null

  /** Mark the scroll behavior as pending / 标记滚动行为仍在进行中 */
  pending: () => void

  /** Resolve the pending scroll promise / resolve 等待中的滚动 promise */
  resolve: () => void
}

let promise: Promise<void> | null = null
let promiseResolve: (() => void) | null = null

const scrollPromise: ScrollPromise = {
  wait: () => promise,
  pending: () => {
    promise = new Promise((resolve) => {
      promiseResolve = resolve
    })
  },
  resolve: () => {
    promiseResolve?.()
    promise = null
    promiseResolve = null
  },
}

/**
 * Get the shared scroll promise
 *
 * 获取共享的滚动 promise
 *
 * @example
 *   import { useScrollPromise } from '@vuepress/theme-classic/client'
 *
 *   const scrollPromise = useScrollPromise()
 *
 * @returns The shared scroll promise / 共享的滚动 promise
 */
export const useScrollPromise = (): ScrollPromise => scrollPromise
