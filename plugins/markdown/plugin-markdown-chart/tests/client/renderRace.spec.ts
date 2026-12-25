// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/shared'
import { setColorMode } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import ChartJS from '../../src/client/components/ChartJS.js'
import ECharts from '../../src/client/components/ECharts.js'
import FlowChart from '../../src/client/components/FlowChart.js'
import MarkMap from '../../src/client/components/MarkMap.js'
import Mermaid, {
  mermaidLoaderKey,
} from '../../src/client/components/Mermaid.js'
import type { MermaidRuntime } from '../../src/client/components/Mermaid.js'
import { defineMermaidConfig } from '../../src/client/helpers/index.js'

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
    (
      container: HTMLElement,
      theme?: string,
    ) => {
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

  const flowchartChart = {
    clean: vi.fn<() => void>(),
    draw: vi.fn<(id: string, options: unknown) => void>(),
  }

  const flowchartParse = vi.fn<(code: string) => typeof flowchartChart>(
    () => flowchartChart,
  )

  const mermaidInitialize = vi.fn<(options: unknown) => void>()
  const mermaidDetectType = vi.fn<(code: string) => string>(() => 'flowchart')

  const mermaidRenderCalls: Deferred<{
    svg: string
    bindFunctions?: (element: Element) => void
  }>[] = []

  const mermaidRender = vi.fn<
    (
      id: string,
      code: string,
    ) => Promise<{
      svg: string
      bindFunctions?: (element: Element) => void
    }>
  >(() => {
    const deferred = createDeferred<{
      svg: string
      bindFunctions?: (element: Element) => void
    }>()

    mermaidRenderCalls.push(deferred)

    return deferred.promise
  })

  return {
    chartJs: ChartJsMock,
    chartJsConstructions,
    chartjs: createDeferred(),
    contentUpdatedCallbacks: new Set<(reason: string) => unknown>(),
    createDeferred,
    echarts: createDeferred(),
    echartsInit,
    flowchart: createDeferred(),
    flowchartChart,
    flowchartParse,
    markmapCreate,
    mermaid: createDeferred<MermaidRuntime>(),
    mermaidDetectType,
    mermaidInitialize,
    mermaidRender,
    mermaidRenderCalls,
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
vi.mock('flowchart.ts', () => mocks.flowchart.promise)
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
  mocks.flowchart = mocks.createDeferred()
  mocks.mermaid = mocks.createDeferred<MermaidRuntime>()
  mocks.contentUpdatedCallbacks.clear()
  mocks.markmapCreate.mockClear()
  mocks.echartsInit.mockClear()
  mocks.chartJsConstructions.length = 0
  mocks.flowchartChart.clean.mockClear()
  mocks.flowchartChart.draw.mockReset()
  mocks.flowchartParse.mockClear()
  mocks.mermaidInitialize.mockClear()
  mocks.mermaidDetectType.mockReset()
  mocks.mermaidDetectType.mockReturnValue('flowchart')
  mocks.mermaidRender.mockClear()
  mocks.mermaidRenderCalls.length = 0

  // A preview overlay is appended to the body, outliving the mounted component
  document.querySelectorAll('.mermaid-preview').forEach((element) => {
    element.remove()
  })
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
 * Resolve the deferred flowchart module
 *
 * 让延迟的 flowchart 模块完成加载
 *
 * @returns Nothing / 无返回值
 */
const resolveFlowchartModules = (): void => {
  mocks.flowchart.resolve({ parse: mocks.flowchartParse })
}

/**
 * Resolve the deferred mermaid runtime
 *
 * 让延迟的 mermaid 运行时完成加载
 *
 * @param diagrams - The installed diagram ids / 已安装的图表 ID
 * @returns Nothing / 无返回值
 */
const resolveMermaidModules = (diagrams?: MermaidRuntime['diagrams']): void => {
  mocks.mermaid.resolve({
    mermaid: {
      initialize: mocks.mermaidInitialize,
      detectType: mocks.mermaidDetectType,
      render: mocks.mermaidRender,
    },
    ...(diagrams ? { diagrams } : {}),
  })
}

/**
 * Resolve one pending `mermaid.render()` call
 *
 * 让一次待完成的 `mermaid.render()` 调用返回
 *
 * @param index - The index of the call / 调用序号
 * @param svg - The svg to return / 要返回的 svg
 * @param bindFunctions - The bind functions to return / 要返回的绑定函数
 * @returns Nothing / 无返回值
 */
const resolveMermaidRender = (
  index: number,
  svg: string,
  bindFunctions?: (element: Element) => void,
): void => {
  mocks.mermaidRenderCalls[index]?.resolve({ svg, bindFunctions })
}

/**
 * Mount a Mermaid component with the provided runtime loader
 *
 * 使用提供的运行时加载器挂载 Mermaid 组件
 *
 * @param code - The encoded Mermaid code / 编码后的 Mermaid 代码
 * @returns The mounted component / 已挂载的组件
 */
const mountMermaid = (code: string): ReturnType<typeof mount> =>
  mount(Mermaid, {
    props: { code },
    global: {
      provide: {
        [mermaidLoaderKey]: () => mocks.mermaid.promise,
      },
    },
  })

/**
 * Trigger the content update listeners that `FlowChart` registers, which is how
 * a page update starts a render
 *
 * 触发 `FlowChart` 注册的内容更新监听器，页面更新正是通过它开始渲染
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

    await nextTick()
    wrapper.unmount()

    resolveEChartsModules()
    await flushPromises()

    expect(mocks.echartsInit).not.toHaveBeenCalled()
  })

  it('should init the chart against the container when it stays mounted', async () => {
    resetMocks()

    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    await nextTick()
    resolveEChartsModules()
    await flushPromises()

    expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
    expect(mocks.echartsInit.mock.calls[0]?.[0]).toBeInstanceOf(HTMLElement)
    expect(mocks.echartsInit.mock.calls[0]?.[1]).toBeUndefined()

    wrapper.unmount()
  })

  it('should init the chart with the dark theme when dark mode is enabled', async () => {
    resetMocks()

    const restore = setColorMode('dark')
    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    try {
      await nextTick()
      resolveEChartsModules()
      await flushPromises()

      expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
      expect(mocks.echartsInit.mock.calls[0]?.[1]).toBe('dark')
    } finally {
      wrapper.unmount()
      restore()
    }
  })

  it('should only apply the latest render request', async () => {
    resetMocks()

    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    const restore = setColorMode('dark')

    try {
      // the module is still loading when the color mode changes
      await nextTick()
      await flushPromises()

      resolveEChartsModules()
      await flushPromises()

      expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
      expect(mocks.echartsInit.mock.calls[0]?.[1]).toBe('dark')
    } finally {
      wrapper.unmount()
      restore()
    }
  })

  it('should re-init the chart when the color mode changes after rendering', async () => {
    resetMocks()

    const restore = setColorMode('light')
    const wrapper = mount(ECharts, { props: { config: CONFIG } })

    try {
      await nextTick()
      resolveEChartsModules()
      await flushPromises()

      expect(mocks.echartsInit).toHaveBeenCalledTimes(1)
      expect(mocks.echartsInit.mock.calls[0]?.[1]).toBeUndefined()

      setColorMode('dark')
      await nextTick()
      await flushPromises()

      expect(mocks.echartsInit).toHaveBeenCalledTimes(2)
      expect(mocks.echartsInit.mock.calls[1]?.[1]).toBe('dark')
      expect(
        mocks.echartsInit.mock.results[0]?.value.dispose,
      ).toHaveBeenCalledTimes(1)

      setColorMode('light')
      await nextTick()
      await flushPromises()

      expect(mocks.echartsInit).toHaveBeenCalledTimes(3)
      expect(mocks.echartsInit.mock.calls[2]?.[1]).toBeUndefined()
      expect(
        mocks.echartsInit.mock.results[1]?.value.dispose,
      ).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
      restore()
    }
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

describe('chart.js configuration', () => {
  it('should use the canvas element and pass theme defaults per chart', async () => {
    resetMocks()

    const restore = setColorMode('dark')
    const wrapper = mount(ChartJS, {
      props: {
        config: encodeData(
          JSON.stringify({
            type: 'bar',
            data: { labels: [], datasets: [] },
            options: { responsive: false },
          }),
        ),
      },
    })

    try {
      await nextTick()
      resolveChartJsModules()
      await flushPromises()

      expect(mocks.chartJs.defaults).toStrictEqual({})

      const [canvas, data] = mocks.chartJsConstructions[0] as [
        HTMLCanvasElement,
        { options: Record<string, unknown> },
      ]

      expect(canvas).toBe(wrapper.find('canvas').element)
      expect(data.options).toMatchObject({
        borderColor: '#ccc',
        color: '#fff',
        maintainAspectRatio: false,
        responsive: false,
      })
    } finally {
      wrapper.unmount()
      restore()
    }
  })

  it('should keep options provided by the chart config', async () => {
    resetMocks()

    const wrapper = mount(ChartJS, {
      props: {
        config: encodeData(
          JSON.stringify({
            type: 'bar',
            data: { labels: [], datasets: [] },
            options: { color: '#123456', maintainAspectRatio: true },
          }),
        ),
      },
    })

    await nextTick()
    resolveChartJsModules()
    await flushPromises()

    const [, data] = mocks.chartJsConstructions[0] as [
      HTMLCanvasElement,
      { options: Record<string, unknown> },
    ]

    expect(data.options).toMatchObject({
      color: '#123456',
      maintainAspectRatio: true,
    })

    wrapper.unmount()
  })
})

describe('flowchart render race', () => {
  it('should not parse or draw the chart when the component is unmounted during the import', async () => {
    resetMocks()

    const wrapper = mount(FlowChart, { props: { code: CONTENT } })

    fireContentUpdated()
    wrapper.unmount()

    resolveFlowchartModules()
    await flushPromises()

    expect(mocks.flowchartParse).not.toHaveBeenCalled()
    expect(mocks.flowchartChart.draw).not.toHaveBeenCalled()
  })

  it('should draw the chart against the visible container when it stays mounted', async () => {
    resetMocks()

    const wrapper = mount(FlowChart, { props: { code: CONTENT } })
    const wrapperStyles: string[] = []

    // flowchart.ts measures the text boxes of the elements, so the wrapper
    // must be visible when the chart is drawn
    mocks.flowchartChart.draw.mockImplementation(() => {
      wrapperStyles.push(
        String(
          wrapper.find('.flowchart-wrapper').element.getAttribute('style'),
        ),
      )
    })

    fireContentUpdated()
    resolveFlowchartModules()
    await flushPromises()

    expect(mocks.flowchartParse).toHaveBeenCalledTimes(1)
    expect(mocks.flowchartChart.draw).toHaveBeenCalledTimes(1)
    expect(mocks.flowchartChart.draw.mock.calls[0]?.[0]).toBe(
      wrapper.find('.flowchart-wrapper').attributes('id'),
    )
    expect(wrapperStyles).toStrictEqual(['display: block;'])

    wrapper.unmount()
  })

  it('should only draw the latest render request', async () => {
    resetMocks()

    const wrapper = mount(FlowChart, { props: { code: CONTENT } })

    // two updates arrive while the module is still loading
    fireContentUpdated()
    fireContentUpdated()

    resolveFlowchartModules()
    await flushPromises()

    expect(mocks.flowchartParse).toHaveBeenCalledTimes(1)
    expect(mocks.flowchartChart.draw).toHaveBeenCalledTimes(1)

    wrapper.unmount()
  })

  it('should not draw the chart when the component is unmounted between parsing and drawing', async () => {
    resetMocks()

    const wrapper = mount(FlowChart, { props: { code: CONTENT } })

    mocks.flowchartParse.mockImplementationOnce(() => {
      // the chart waits for the next tick before drawing, so unmounting while
      // it is being parsed simulates an unmount during that wait
      wrapper.unmount()

      return mocks.flowchartChart
    })

    fireContentUpdated()
    resolveFlowchartModules()
    await flushPromises()

    expect(mocks.flowchartParse).toHaveBeenCalledTimes(1)
    expect(mocks.flowchartChart.draw).not.toHaveBeenCalled()
  })
})

describe('mermaid render race', () => {
  it('should not render the diagram when the component is unmounted during the import', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    wrapper.unmount()

    resolveMermaidModules()
    await flushPromises()

    expect(mocks.mermaidRender).not.toHaveBeenCalled()
  })

  it('should render the diagram when it stays mounted', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules()
    await flushPromises()

    expect(mocks.mermaidRender).toHaveBeenCalledTimes(1)
    expect(mocks.mermaidRender.mock.calls[0]?.[1]).toBe('# Root')
    expect(mocks.mermaidDetectType).not.toHaveBeenCalled()

    resolveMermaidRender(0, '<svg id="mermaid-diagram"></svg>')
    await flushPromises()

    expect(wrapper.find('.mermaid-content svg').exists()).toBe(true)

    wrapper.unmount()
  })

  it('should render the actions only after the diagram is available', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()

    expect(wrapper.find('.mermaid-actions').exists()).toBe(false)

    resolveMermaidModules()
    await flushPromises()

    expect(wrapper.find('.mermaid-actions').exists()).toBe(false)

    resolveMermaidRender(0, '<svg id="mermaid-diagram"></svg>')
    await flushPromises()

    expect(wrapper.find('.mermaid-actions').exists()).toBe(true)
    expect(wrapper.find('.preview-button').exists()).toBe(true)
    expect(wrapper.find('.download-button').exists()).toBe(true)

    wrapper.unmount()
  })

  it('should bind the rendered diagram interactions after mounting the svg', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules()
    await flushPromises()

    const bindFunctions = vi.fn<(element: Element) => void>()

    resolveMermaidRender(0, '<svg id="mermaid-diagram"></svg>', bindFunctions)
    await flushPromises()

    expect(bindFunctions).toHaveBeenCalledTimes(1)
    expect(bindFunctions).toHaveBeenCalledWith(
      wrapper.find('.mermaid-content').element,
    )

    wrapper.unmount()
  })

  it('should read the Mermaid options when the render starts', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    try {
      await nextTick()
      defineMermaidConfig({ theme: 'forest' })

      resolveMermaidModules()
      await flushPromises()

      expect(mocks.mermaidInitialize).toHaveBeenCalledWith(
        expect.objectContaining({ theme: 'forest' }),
      )
    } finally {
      wrapper.unmount()
      defineMermaidConfig({})
    }
  })

  it('should only allow the diagrams installed with the base package', async () => {
    resetMocks()
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    mocks.mermaidDetectType.mockReturnValue('flowchart-v2')

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules(['flowchart'])
    await flushPromises()

    expect(mocks.mermaidDetectType).toHaveBeenCalledWith('# Root')
    expect(mocks.mermaidRender).toHaveBeenCalledTimes(1)
    expect(warn).not.toHaveBeenCalled()

    wrapper.unmount()
    warn.mockRestore()
  })

  it('should warn when the detected diagram package is not installed', async () => {
    resetMocks()
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    mocks.mermaidDetectType.mockReturnValue('pie')

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules(['flowchart'])
    await flushPromises()

    expect(mocks.mermaidRender).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(
      '[mermaid]: Diagram type "pie" requires @mermaid-js/diagram-pie. Install it to render this diagram.',
    )

    wrapper.unmount()
    warn.mockRestore()
  })

  it('should only apply the latest render result', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules()
    await flushPromises()

    // a code update arrives while the first render is still in progress
    await wrapper.setProps({ code: encodeData('graph LR') })
    await flushPromises()

    expect(mocks.mermaidRender).toHaveBeenCalledTimes(2)

    resolveMermaidRender(1, '<svg id="latest-diagram"></svg>')
    await flushPromises()

    resolveMermaidRender(0, '<svg id="stale-diagram"></svg>')
    await flushPromises()

    expect(wrapper.find('.mermaid-content').html()).toContain('latest-diagram')
    expect(wrapper.find('.mermaid-content').html()).not.toContain(
      'stale-diagram',
    )

    wrapper.unmount()
  })
})

describe('mermaid preview', () => {
  it('should remove the preview overlay on unmount', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules()
    await flushPromises()
    resolveMermaidRender(0, '<svg id="mermaid-diagram"></svg>')
    await flushPromises()

    await wrapper.find('.preview-button').trigger('click')

    expect(document.querySelector('.mermaid-preview')).not.toBeNull()

    wrapper.unmount()

    expect(document.querySelector('.mermaid-preview')).toBeNull()
  })

  it('should close the preview overlay on click', async () => {
    resetMocks()

    const wrapper = mountMermaid(CONTENT)

    await nextTick()
    resolveMermaidModules()
    await flushPromises()
    resolveMermaidRender(0, '<svg id="mermaid-diagram"></svg>')
    await flushPromises()

    await wrapper.find('.preview-button').trigger('click')
    document.querySelector<HTMLElement>('.mermaid-preview')?.click()

    expect(document.querySelector('.mermaid-preview')).toBeNull()

    wrapper.unmount()
  })
})
