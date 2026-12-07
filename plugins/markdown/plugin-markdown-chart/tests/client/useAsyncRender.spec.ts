// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import type {
  AsyncRenderContext,
  AsyncRenderInstance,
} from '../../src/client/composables/useAsyncRender.js'
import { useAsyncRender } from '../../src/client/composables/useAsyncRender.js'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
}

const createDeferred = <T>(): Deferred<T> => {
  let resolvePromise!: (value: T) => void
  const promise = new Promise<T>((resolve) => {
    resolvePromise = resolve
  })

  return { promise, resolve: resolvePromise }
}

/**
 * Mount a component that uses the composable
 *
 * 挂载一个使用该组合式函数的组件
 *
 * @param render - Render function / 渲染函数
 * @param dispose - Dispose function / 销毁函数
 * @returns The composable state and the mounted wrapper / 组合式函数状态与挂载的组件
 */
const mountProbe = (
  render: (context: AsyncRenderContext) => Promise<void>,
  dispose: () => void,
): {
  api: AsyncRenderInstance
  wrapper: ReturnType<typeof mount>
} => {
  let api!: AsyncRenderInstance

  const Probe = defineComponent({
    name: 'AsyncRenderProbe',
    setup() {
      api = useAsyncRender(render, dispose)

      return (): ReturnType<typeof h> => h('div')
    },
  })

  const wrapper = mount(Probe)

  return { api, wrapper }
}

describe('async render lifecycle', () => {
  it('should only apply the latest render result', async () => {
    const deferreds: Deferred<void>[] = []
    const applied: number[] = []
    let renderCount = 0

    const { api } = mountProbe(async ({ isCurrent }) => {
      const index = renderCount + 1

      renderCount += 1
      const deferred = createDeferred<void>()

      deferreds.push(deferred)

      await deferred.promise

      // oxlint-disable-next-line vitest/no-conditional-in-test
      if (isCurrent()) applied.push(index)
    }, vi.fn<() => void>())

    const first = api.render()
    const second = api.render()

    // resolving the superseded render must neither apply its result nor mark
    // the latest render as loaded
    deferreds[0].resolve(undefined)
    await first

    expect(applied).toStrictEqual([])
    expect(api.loaded.value).toBe(false)

    deferreds[1].resolve(undefined)
    await second

    expect(applied).toStrictEqual([2])
    expect(api.loaded.value).toBe(true)
  })

  it('should stop writing the state after unmount', async () => {
    const deferred = createDeferred<void>()
    const dispose = vi.fn<() => void>()
    let applied = false

    const { api, wrapper } = mountProbe(async ({ isCurrent }) => {
      await deferred.promise

      // oxlint-disable-next-line vitest/no-conditional-in-test
      if (isCurrent()) applied = true
    }, dispose)

    const pending = api.render()

    wrapper.unmount()
    deferred.resolve(undefined)
    await pending

    expect(applied).toBe(false)
    expect(api.loaded.value).toBe(false)
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('should dispose the previous result before reloading', async () => {
    const applied: number[] = []
    const events: string[] = []
    const dispose = vi.fn<() => void>(() => {
      events.push('dispose')
    })
    let renderCount = 0

    const { api } = mountProbe(async ({ isCurrent }) => {
      const index = renderCount + 1

      renderCount += 1

      await Promise.resolve()

      // oxlint-disable-next-line vitest/no-conditional-in-test
      if (isCurrent()) applied.push(index)

      events.push(`render-${index}`)
    }, dispose)

    await api.render()

    expect(applied).toStrictEqual([1])
    expect(events).toStrictEqual(['render-1'])
    expect(dispose).not.toHaveBeenCalled()

    await api.reload()

    expect(dispose).toHaveBeenCalledTimes(1)
    expect(events).toStrictEqual(['render-1', 'dispose', 'render-2'])
    expect(applied).toStrictEqual([1, 2])
    expect(api.loaded.value).toBe(true)
  })

  it('should discard the in-flight render when it is reloaded', async () => {
    const deferreds: Deferred<void>[] = []
    const applied: number[] = []
    const dispose = vi.fn<() => void>()

    const { api } = mountProbe(async ({ isCurrent }) => {
      const deferred = createDeferred<void>()

      deferreds.push(deferred)
      await deferred.promise

      // oxlint-disable-next-line vitest/no-conditional-in-test
      if (isCurrent()) applied.push(deferreds.indexOf(deferred) + 1)
    }, dispose)

    const pending = api.render()
    const reloaded = api.reload()

    await flushPromises()

    expect(deferreds).toHaveLength(2)

    // resolving the superseded render must not apply its result
    deferreds[0].resolve(undefined)
    await pending

    expect(applied).toStrictEqual([])

    deferreds[1].resolve(undefined)
    await reloaded

    expect(applied).toStrictEqual([2])
    expect(dispose).toHaveBeenCalledTimes(1)
    expect(api.loaded.value).toBe(true)
  })

  it('should dispose the result once on unmount', () => {
    const dispose = vi.fn<() => void>()

    const { wrapper } = mountProbe(async () => {}, dispose)

    wrapper.unmount()

    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('should mark the render as loaded before it finishes', async () => {
    const deferred = createDeferred<void>()
    const { api } = mountProbe(async ({ markLoaded }) => {
      markLoaded()

      await deferred.promise
    }, vi.fn<() => void>())

    const pending = api.render()

    expect(api.loaded.value).toBe(true)

    deferred.resolve(undefined)
    await pending
  })

  it('should skip rendering during server side rendering', async () => {
    const render = vi.fn<(context: AsyncRenderContext) => Promise<void>>(
      async () => {},
    )
    const { api } = mountProbe(render, vi.fn<() => void>())

    const globals = globalThis as unknown as { __VUEPRESS_SSR__?: boolean }
    const previous = globals.__VUEPRESS_SSR__

    globals.__VUEPRESS_SSR__ = true

    try {
      await api.render()

      expect(render).not.toHaveBeenCalled()
    } finally {
      globals.__VUEPRESS_SSR__ = previous
    }
  })
})
