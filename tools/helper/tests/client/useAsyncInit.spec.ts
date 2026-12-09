// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the fake timers are reset between tests

import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import type {
  AsyncInitContext,
  AsyncInitInstance,
  AsyncInitOptions,
} from '../../src/client/composables/useAsyncInit.js'
import { useAsyncInit } from '../../src/client/composables/useAsyncInit.js'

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
 * @param options - Composable options / 组合式函数选项
 * @returns The composable state and the mounted wrapper / 组合式函数状态与挂载后的组件
 */
const mountProbe = <T>(
  options: AsyncInitOptions<T>,
): { api: AsyncInitInstance; wrapper: VueWrapper } => {
  let api!: AsyncInitInstance

  const Probe = defineComponent({
    name: 'AsyncInitProbe',
    setup() {
      api = useAsyncInit(options)

      return (): ReturnType<typeof h> => h('div')
    },
  })

  const wrapper = mount(Probe)

  return { api, wrapper }
}

const flush = async (): Promise<void> => {
  await nextTick()
  await flushPromises()
}

describe('async init lifecycle', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should load and set up immediately without a delay', async () => {
    const load = vi.fn<(signal: AbortSignal) => Promise<string>>(() =>
      Promise.resolve('value'),
    )
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api } = mountProbe({ load, setup })

    expect(api.loaded.value).toBe(false)

    await api.run()

    expect(load).toHaveBeenCalledTimes(1)
    expect(load.mock.calls[0]?.[0]).toBeInstanceOf(AbortSignal)
    expect(setup).toHaveBeenCalledTimes(1)
    expect(setup.mock.calls[0]?.[0]).toBe('value')
    expect(api.loaded.value).toBe(true)
  })

  it('should wait for the delay before setting up', async () => {
    vi.useFakeTimers()

    const load = vi.fn<(signal: AbortSignal) => Promise<string>>(() =>
      Promise.resolve('value'),
    )
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api } = mountProbe({ delay: 1000, load, setup })

    const pending = api.run()

    await vi.advanceTimersByTimeAsync(0)

    expect(load).toHaveBeenCalledTimes(1)
    expect(setup).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(999)

    expect(setup).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    await pending

    expect(setup).toHaveBeenCalledTimes(1)
    expect(api.loaded.value).toBe(true)
  })

  it('should set up synchronously when there is nothing to load', async () => {
    const setup = vi.fn<(value: void, context: AsyncInitContext) => void>()
    const { api } = mountProbe({ setup })

    const pending = api.run()

    // the setup is not deferred by an async load or a delay
    expect(setup).toHaveBeenCalledTimes(1)

    await pending

    expect(api.loaded.value).toBe(true)
  })

  it('should mark the state as loaded before setup finishes', async () => {
    const deferred = createDeferred<void>()
    const { api } = mountProbe({
      load: () => Promise.resolve('value'),
      setup: async (_value, { markLoaded }) => {
        markLoaded()

        await deferred.promise
      },
    })

    const pending = api.run()

    await flush()

    expect(api.loaded.value).toBe(true)

    deferred.resolve(undefined)
    await pending
  })

  it('should abort the load and skip setup when unmounted while loading', async () => {
    const deferred = createDeferred<string>()
    const signals: AbortSignal[] = []
    const load = vi.fn<(signal: AbortSignal) => Promise<string>>((signal) => {
      signals.push(signal)

      return deferred.promise
    })
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const onError = vi.fn<(error: unknown) => void>()
    const { api, wrapper } = mountProbe({ load, onError, setup })

    const pending = api.run()

    await flush()

    wrapper.unmount()

    expect(signals[0]?.aborted).toBe(true)

    deferred.resolve('value')
    await pending

    expect(setup).not.toHaveBeenCalled()
    expect(onError).not.toHaveBeenCalled()
    expect(api.loaded.value).toBe(false)
  })

  it('should not leave a timer running when unmounted during the delay', async () => {
    vi.useFakeTimers()

    const load = vi.fn<(signal: AbortSignal) => Promise<string>>(() =>
      Promise.resolve('value'),
    )
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api, wrapper } = mountProbe({ delay: 1000, load, setup })

    const pending = api.run()

    await vi.advanceTimersByTimeAsync(0)

    expect(vi.getTimerCount()).toBe(1)

    wrapper.unmount()

    expect(vi.getTimerCount()).toBe(0)

    await pending

    expect(setup).not.toHaveBeenCalled()
  })

  it('should only set up the latest run when runs overlap', async () => {
    const deferreds: Deferred<string>[] = []
    const signals: AbortSignal[] = []
    const load = vi.fn<(signal: AbortSignal) => Promise<string>>((signal) => {
      signals.push(signal)

      const deferred = createDeferred<string>()

      deferreds.push(deferred)

      return deferred.promise
    })
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api } = mountProbe({ load, setup })

    const first = api.run()

    await flush()

    const second = api.run()

    await flush()

    expect(setup).not.toHaveBeenCalled()
    expect(signals[0]?.aborted).toBe(true)
    expect(signals[1]?.aborted).toBe(false)

    deferreds[0].resolve('first')
    await first

    expect(setup).not.toHaveBeenCalled()

    deferreds[1].resolve('second')
    await second

    expect(setup).toHaveBeenCalledTimes(1)
    expect(setup).toHaveBeenCalledWith(
      'second',
      expect.objectContaining({ isCurrent: expect.any(Function) }),
    )
    expect(api.loaded.value).toBe(true)
  })

  it('should clean up the previous result before loading again', async () => {
    const events: string[] = []
    let runIndex = 0
    const load = (): Promise<number> => {
      runIndex += 1
      events.push(`load-${runIndex}`)

      return Promise.resolve(runIndex)
    }
    const { api } = mountProbe({
      load,
      setup: (value): (() => void) => {
        events.push(`setup-${value}`)

        return () => {
          events.push(`cleanup-${value}`)
        }
      },
    })

    await api.run()
    await api.run()

    expect(events).toStrictEqual([
      'load-1',
      'setup-1',
      'cleanup-1',
      'load-2',
      'setup-2',
    ])
  })

  it('should run a cleanup registered before an await when superseded', async () => {
    const cleanup = vi.fn<() => void>()
    const deferred = createDeferred<void>()
    let applied = false
    let setupCount = 0
    const { api } = mountProbe({
      load: () => Promise.resolve('value'),
      setup: async (_value, { isCurrent, onCleanup }) => {
        setupCount += 1

        // oxlint-disable-next-line vitest/no-conditional-in-test
        if (setupCount > 1) return

        onCleanup(cleanup)

        await deferred.promise

        // oxlint-disable-next-line vitest/no-conditional-in-test
        if (isCurrent()) applied = true
      },
    })

    const first = api.run()

    await flush()

    const second = api.run()

    await flush()

    // the resource created by the superseded run is released immediately,
    // without waiting for that run to finish
    expect(cleanup).toHaveBeenCalledTimes(1)

    deferred.resolve(undefined)
    await first
    await second

    expect(applied).toBe(false)
  })

  it('should release a cleanup returned after the run was superseded', async () => {
    const cleanup = vi.fn<() => void>()
    const deferred = createDeferred<void>()
    let runIndex = 0
    const { api } = mountProbe({
      load: () => {
        runIndex += 1

        return Promise.resolve(runIndex)
      },
      setup: async (value) => {
        // oxlint-disable-next-line vitest/no-conditional-in-test
        if (value > 1) return undefined

        await deferred.promise

        return cleanup
      },
    })

    const first = api.run()

    await flush()

    const second = api.run()

    await flush()

    expect(cleanup).not.toHaveBeenCalled()

    deferred.resolve(undefined)
    await first
    await second

    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('should report a load error and allow a retry', async () => {
    const onError = vi.fn<(error: unknown) => void>()
    const error = new Error('failed to load')
    const load = vi
      .fn<(signal: AbortSignal) => Promise<string>>()
      .mockRejectedValueOnce(error)
      .mockResolvedValue('value')
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api } = mountProbe({ load, onError, setup })

    await expect(api.run()).resolves.toBeUndefined()

    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith(error)
    expect(setup).not.toHaveBeenCalled()
    expect(api.loaded.value).toBe(false)

    await api.run()

    expect(setup).toHaveBeenCalledTimes(1)
    expect(api.loaded.value).toBe(true)
  })

  it('should report a setup error and clear the loaded state', async () => {
    const onError = vi.fn<(error: unknown) => void>()
    const error = new Error('failed to set up')
    const { api } = mountProbe({
      load: () => Promise.resolve('value'),
      setup: () => Promise.reject(error),
      onError,
    })

    await api.run()

    expect(onError).toHaveBeenCalledWith(error)
    expect(api.loaded.value).toBe(false)
  })

  it('should release the resources created before the setup throws', async () => {
    const cleanup = vi.fn<() => void>()
    const error = new Error('failed to set up')
    const onError = vi.fn<(error: unknown) => void>()
    const { api } = mountProbe({
      load: () => Promise.resolve('value'),
      setup: (_value, { onCleanup }) => {
        onCleanup(cleanup)

        throw error
      },
      onError,
    })

    await api.run()

    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith(error)
    expect(api.loaded.value).toBe(false)
  })

  it('should not leak a rejection when the error handler throws', async () => {
    const { api } = mountProbe({
      load: () => Promise.reject(new Error('failed to load')),
      setup: () => {},
      onError: () => {
        throw new Error('failed to handle')
      },
    })

    await expect(api.run()).resolves.toBeUndefined()
  })

  it('should isolate a failing cleanup and keep loading the next run', async () => {
    const error = new Error('failed to clean up')
    const onError = vi.fn<(error: unknown) => void>()
    const secondCleanup = vi.fn<() => void>()
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>(
      (_value, { onCleanup }) => {
        onCleanup(() => {
          throw error
        })
        onCleanup(secondCleanup)
      },
    )
    const { api } = mountProbe({
      load: () => Promise.resolve('value'),
      setup,
      onError,
    })

    await api.run()
    await api.run()

    expect(onError).toHaveBeenCalledWith(error)
    // the failing cleanup must not prevent the following cleanup from running
    expect(secondCleanup).toHaveBeenCalledTimes(1)
    expect(setup).toHaveBeenCalledTimes(2)
  })

  it('should clean up once on unmount', async () => {
    const cleanup = vi.fn<() => void>()
    const { api, wrapper } = mountProbe({
      load: () => Promise.resolve('value'),
      setup: () => cleanup,
    })

    await api.run()

    wrapper.unmount()

    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('should not start anything during server side rendering', async () => {
    const load = vi.fn<(signal: AbortSignal) => Promise<string>>(() =>
      Promise.resolve('value'),
    )
    const { api } = mountProbe({ load, setup: () => {} })
    const globals = globalThis as unknown as { __VUEPRESS_SSR__?: boolean }
    const previous = globals.__VUEPRESS_SSR__

    globals.__VUEPRESS_SSR__ = true

    try {
      await api.run()

      expect(load).not.toHaveBeenCalled()
    } finally {
      globals.__VUEPRESS_SSR__ = previous
    }
  })

  it('should skip the setup when disposed while loading', async () => {
    const deferred = createDeferred<string>()
    const setup = vi.fn<(value: string, context: AsyncInitContext) => void>()
    const { api } = mountProbe({
      load: () => deferred.promise,
      setup,
    })

    const pending = api.run()

    await flush()

    api.dispose()
    deferred.resolve('value')
    await pending

    expect(setup).not.toHaveBeenCalled()
    expect(api.loaded.value).toBe(false)
  })
})
