import type { AsyncInitContext } from '@vuepress/helper/client'
import { useAsyncInit } from '@vuepress/helper/client'
import type { Ref } from 'vue'
import { nextTick, onUnmounted } from 'vue'

/**
 * Context of one render call
 *
 * 单次渲染调用的上下文
 */
export interface AsyncRenderContext {
  /**
   * Whether this render is still the latest one and the component is mounted
   *
   * 本次渲染是否仍是最新一次且组件尚未卸载
   */
  isCurrent: () => boolean

  /**
   * Mark the latest render as loaded before it finishes, for the content that
   * must be visible before the render completes
   *
   * 在渲染结束前将最新一次渲染标记为已加载，用于必须在渲染完成前可见的内容
   */
  markLoaded: () => void
}

/**
 * Async render state returned by `useAsyncRender()`
 *
 * `useAsyncRender()` 返回的异步渲染状态
 */
export interface AsyncRenderInstance {
  /**
   * Whether the latest render has finished or has been marked as loaded
   *
   * 最新一次渲染是否已完成，或被提前标记为已加载
   */
  loaded: Readonly<Ref<boolean>>

  /**
   * Start a render, superseding the in-flight renders
   *
   * 开始一次渲染，并使进行中的渲染失效
   */
  render: () => Promise<void>

  /**
   * Dispose the current result, then render again
   *
   * 销毁当前结果后重新渲染
   */
  reload: () => Promise<void>

  /**
   * Invalidate the in-flight renders and dispose the current result
   *
   * 使进行中的渲染失效并销毁当前结果
   */
  dispose: () => void
}

/**
 * Manage the async render lifecycle of a component
 *
 * The render function receives a context that reports whether it is still the
 * latest render, so the work after every `await` can stop before touching the
 * component state once it has been superseded or the component is unmounted.
 * The dispose function runs before every reload and once on unmount.
 *
 * 管理组件的异步渲染生命周期
 *
 * 渲染函数收到的上下文会告知它是否仍是最新一次渲染，因此每个 `await`
 * 之后的工作在被取代或组件卸载后可据此停止写入组件状态。销毁函数会在每次重新渲染前以及卸载时各执行一次。
 *
 * @param renderFn - Render function / 渲染函数
 * @param disposeResult - Idempotent dispose function / 幂等的销毁函数
 * @returns Async render state / 异步渲染状态
 * @internal
 */
export const useAsyncRender = (
  renderFn: (context: AsyncRenderContext) => Promise<void>,
  disposeResult: () => void,
): AsyncRenderInstance => {
  let hasActiveResult = false

  // Registered before the composable so that it observes whether a cleanup is
  // still pending when the component unmounts. The composable only cleans up a
  // run that reached its setup, while the render state has to be disposed after
  // every mount.
  onUnmounted(() => {
    if (!hasActiveResult) disposeResult()
  })

  const { loaded, run, dispose } = useAsyncInit({
    setup: async (_value: void, context: AsyncInitContext) => {
      hasActiveResult = true
      context.onCleanup(() => {
        hasActiveResult = false
        disposeResult()
      })

      await renderFn(context)
    },
  })

  const reload = async (): Promise<void> => {
    dispose()
    await nextTick()
    await run()
  }

  return {
    loaded,
    render: run,
    reload,
    dispose,
  }
}
