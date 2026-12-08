// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/shared'
import { describe, expect, it, vi } from 'vitest'

import ECharts from '../../src/client/components/ECharts.js'
import type { EChartsConfig } from '../../src/client/helpers/index.js'
import {
  defineEChartsConfig,
  setupECharts,
} from '../../src/client/helpers/index.js'

// the component expects compressed data, as the markdown-it extension encodes it
const CONFIG = encodeData('{}')

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
}

const mocks = vi.hoisted(() => {
  const createDeferred = <T>(): Deferred<T> => {
    let resolvePromise!: (value: T) => void
    const promise = new Promise<T>((resolve) => {
      resolvePromise = resolve
    })

    return { promise, resolve: resolvePromise }
  }

  const echartsInit = vi.fn<
    (container: HTMLElement) => {
      dispose: () => void
      resize: (size: unknown) => void
      setOption: (option: unknown) => void
    }
  >(() => ({
    dispose: vi.fn<() => void>(),
    resize: vi.fn<(size: unknown) => void>(),
    setOption: vi.fn<(option: unknown) => void>(),
  }))

  return {
    contentUpdatedCallbacks: new Set<(reason: string) => unknown>(),
    createDeferred,
    echarts: createDeferred(),
    echartsInit,
    setup: createDeferred<void>(),
  }
})

/**
 * The dynamic import stays pending until the test resolves it, so that several
 * charts can start rendering at the same time.
 *
 * An async `vi.mock` factory would resolve earlier than the test controls, and
 * the `import()` form cannot express a deferred promise, so the string form is
 * used on purpose.
 */
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('echarts', () => mocks.echarts.promise)
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('vuepress/client', () => ({
  onContentUpdated: (listener: (reason: string) => unknown): void => {
    mocks.contentUpdatedCallbacks.add(listener)
  },
}))

/**
 * Reset the module registry and the pending imports, so that every test starts
 * with a fresh, unresolved dynamic import
 *
 * 重置模块缓存与待完成的动态导入，使每个用例都从「未完成」状态开始
 *
 * @returns Nothing / 无返回值
 */
const resetMocks = (): void => {
  vi.resetModules()
  mocks.echarts = mocks.createDeferred()
  mocks.setup = mocks.createDeferred<void>()
  mocks.contentUpdatedCallbacks.clear()
  mocks.echartsInit.mockClear()
  defineEChartsConfig({})
}

/**
 * Resolve the deferred echarts module
 *
 * 让延迟的 echarts 模块完成加载
 *
 * @returns Nothing / 无返回值
 */
const resolveEChartsModules = (): void => {
  mocks.echarts.resolve({ init: mocks.echartsInit })
}

/**
 * Trigger the content update listeners that `ECharts` registers, which is how a
 * page update starts a render
 *
 * 触发 `ECharts` 注册的内容更新监听器，页面更新正是通过它开始渲染
 *
 * @returns Nothing / 无返回值
 */
const fireContentUpdated = (): void => {
  for (const listener of mocks.contentUpdatedCallbacks) void listener('mounted')
}

describe('echarts setup', () => {
  it('should run the setup function once when several charts mount together', async () => {
    resetMocks()

    const setup = vi.fn<() => Promise<void>>(() => mocks.setup.promise)

    defineEChartsConfig({ setup })

    const wrapper1 = mount(ECharts, { props: { config: CONFIG } })
    const wrapper2 = mount(ECharts, { props: { config: CONFIG } })

    fireContentUpdated()
    resolveEChartsModules()
    await flushPromises()

    expect(setup).toHaveBeenCalledTimes(1)

    // A chart must not be initialized before the setup function settles.
    expect(mocks.echartsInit).not.toHaveBeenCalled()

    mocks.setup.resolve(undefined)
    await flushPromises()

    expect(setup).toHaveBeenCalledTimes(1)
    expect(mocks.echartsInit).toHaveBeenCalledTimes(2)

    wrapper1.unmount()
    wrapper2.unmount()
  })

  it('should not run the setup function again after it has succeeded', async () => {
    resetMocks()

    const setup = vi.fn<() => Promise<void>>(async () => {})

    defineEChartsConfig({ setup })

    const wrapper1 = mount(ECharts, { props: { config: CONFIG } })

    fireContentUpdated()
    resolveEChartsModules()
    await flushPromises()

    expect(setup).toHaveBeenCalledTimes(1)

    wrapper1.unmount()

    const wrapper2 = mount(ECharts, { props: { config: CONFIG } })

    fireContentUpdated()
    await flushPromises()

    expect(setup).toHaveBeenCalledTimes(1)
    expect(mocks.echartsInit).toHaveBeenCalledTimes(2)

    wrapper2.unmount()
  })
})

describe('echarts setup helper', () => {
  it('should retry the setup function after it fails', async () => {
    const config: EChartsConfig = {
      setup: vi
        .fn<() => Promise<void>>()
        .mockRejectedValueOnce(new Error('setup failed'))
        .mockResolvedValueOnce(undefined),
    }

    await expect(setupECharts(config)).rejects.toThrow('setup failed')
    expect(config.isSetup).toBeFalsy()
    expect(config.setup).toHaveBeenCalledTimes(1)

    await expect(setupECharts(config)).resolves.toBeUndefined()
    expect(config.isSetup).toBe(true)
    expect(config.setup).toHaveBeenCalledTimes(2)
  })

  it('should share a failed setup between concurrent charts', async () => {
    const setup = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('setup failed'))
      .mockResolvedValueOnce(undefined)
    const config: EChartsConfig = { setup }

    const first = setupECharts(config)
    const second = setupECharts(config)

    await expect(first).rejects.toThrow('setup failed')
    await expect(second).rejects.toThrow('setup failed')
    expect(setup).toHaveBeenCalledTimes(1)
    expect(config.isSetup).toBeFalsy()

    await expect(setupECharts(config)).resolves.toBeUndefined()
    expect(setup).toHaveBeenCalledTimes(2)
    expect(config.isSetup).toBe(true)
  })
})
