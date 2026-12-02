// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/shared'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import ChartJS from '../../src/client/components/ChartJS.js'
import ECharts from '../../src/client/components/ECharts.js'
import MarkMap from '../../src/client/components/MarkMap.js'

// the components expect compressed data, as the markdown-it extensions encode it
const CONFIG = encodeData('{}')
const CONTENT = encodeData('# Root')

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

  const markmapCreate = vi.fn<
    (
      svg: SVGSVGElement,
      root: unknown,
      options: unknown,
    ) => { destroy: () => void; fit: () => void; themeClass: string }
  >(() => ({
    destroy: vi.fn<() => void>(),
    fit: vi.fn<() => void>(),
    themeClass: 'markmap-theme',
  }))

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

  const chartJsConstructions: unknown[][] = []

  // a real class, because `new Chart(...)` must work on the mock
  class ChartJsMock {
    static defaults: Record<string, unknown> = {}

    destroy = vi.fn<() => void>()

    constructor(...args: unknown[]) {
      chartJsConstructions.push(args)
    }
  }

  return {
    chartJs: ChartJsMock,
    chartJsConstructions,
    chartjs: createDeferred(),
    contentUpdatedCallbacks: new Set<(reason: string) => unknown>(),
    createDeferred,
    echarts: createDeferred(),
    echartsInit,
    markmapCreate,
    parse: createDeferred(),
    toolbar: createDeferred(),
    view: createDeferred(),
  }
})

/**
 * The dynamic imports stay pending until the test resolves them, so that the
 * component can be unmounted in the middle of a render.
 *
 * An async `vi.mock` factory would resolve earlier than the test controls, and
 * the `import()` form cannot express a deferred promise, so the string form is
 * used on purpose.
 */
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@markmap/parse', () => mocks.parse.promise)
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@markmap/toolbar', () => mocks.toolbar.promise)
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@markmap/view', () => mocks.view.promise)
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('chart.js/auto', () => mocks.chartjs.promise)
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
  mocks.parse = mocks.createDeferred()
  mocks.view = mocks.createDeferred()
  mocks.toolbar = mocks.createDeferred()
  mocks.echarts = mocks.createDeferred()
  mocks.chartjs = mocks.createDeferred()
  mocks.contentUpdatedCallbacks.clear()
  mocks.markmapCreate.mockClear()
  mocks.echartsInit.mockClear()
  mocks.chartJsConstructions.length = 0
}

/**
 * Resolve the deferred markmap modules
 *
 * 让延迟的 markmap 模块完成加载
 *
 * @returns Nothing / 无返回值
 */
const resolveMarkmapModules = (): void => {
  mocks.parse.resolve({ parse: () => ({ frontmatter: {}, root: {} }) })
  mocks.view.resolve({
    Markmap: { create: mocks.markmapCreate },
    resolveViewOptions: () => ({ options: {}, warnings: [] }),
  })
  mocks.toolbar.resolve({
    createToolbar: () => ({
      destroy: vi.fn<() => void>(),
      element: document.createElement('div'),
    }),
  })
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
 * Resolve the deferred chart.js module
 *
 * 让延迟的 chart.js 模块完成加载
 *
 * @returns Nothing / 无返回值
 */
const resolveChartJsModules = (): void => {
  mocks.chartjs.resolve({ default: mocks.chartJs })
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

describe('markmap render race', () => {
  it('should not create the markmap when the component is unmounted during the import', async () => {
    resetMocks()

    const wrapper = mount(MarkMap, { props: { content: CONTENT } })

    // the immediate watcher starts the render, which stops at the import
    await nextTick()
    wrapper.unmount()

    resolveMarkmapModules()
    await flushPromises()

    expect(mocks.markmapCreate).not.toHaveBeenCalled()
  })

  it('should create the markmap with the svg element when it stays mounted', async () => {
    resetMocks()

    const wrapper = mount(MarkMap, { props: { content: CONTENT } })

    await nextTick()
    resolveMarkmapModules()
    await flushPromises()

    expect(mocks.markmapCreate).toHaveBeenCalledTimes(1)
    expect(mocks.markmapCreate.mock.calls[0]?.[0]).toBeInstanceOf(SVGElement)
    expect(wrapper.find('.markmap-wrapper div').exists()).toBe(true)

    wrapper.unmount()
  })
})

describe('echarts render race', () => {
  it('should not init the chart when the component is unmounted during the import', async () => {
    resetMocks()

    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    fireContentUpdated()
    wrapper.unmount()

    resolveEChartsModules()
    await flushPromises()

    expect(mocks.echartsInit).not.toHaveBeenCalled()
  })

  it('should init the chart against the container when it stays mounted', async () => {
    resetMocks()

    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    fireContentUpdated()
    resolveEChartsModules()
    await flushPromises()

    expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
    expect(mocks.echartsInit.mock.calls[0]?.[0]).toBeInstanceOf(HTMLElement)

    wrapper.unmount()
  })

  it('should only apply the latest render request', async () => {
    resetMocks()

    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    // two updates arrive while the module is still loading
    fireContentUpdated()
    fireContentUpdated()

    resolveEChartsModules()
    await flushPromises()

    expect(mocks.echartsInit).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })
})

describe('chart.js render race', () => {
  it('should not create the chart when the component is unmounted during the import', async () => {
    resetMocks()

    const wrapper = mount(ChartJS, { props: { config: CONFIG } })

    await nextTick()
    wrapper.unmount()

    resolveChartJsModules()
    await flushPromises()

    expect(mocks.chartJsConstructions).toHaveLength(0)
  })

  it('should create the chart when it stays mounted', async () => {
    resetMocks()

    const wrapper = mount(ChartJS, { props: { config: CONFIG } })

    await nextTick()
    resolveChartJsModules()
    await flushPromises()

    expect(mocks.chartJsConstructions).toHaveLength(1)

    wrapper.unmount()
  })
})
