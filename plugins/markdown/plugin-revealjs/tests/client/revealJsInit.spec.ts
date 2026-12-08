// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the reveal.js stub must be registered before the component import, and the mocks are restored after each test
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { encodeData } from '@vuepress/helper/client'
import { stubTempModule } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest'
import type { Component, Ref, VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'

import { injectRevealJsConfig } from '../../src/client/helpers/revealJs.js'

type RevealModule = () => unknown[] | Promise<unknown[]>

// Mock reveal.js factory used by the component
let loadRevealJs: RevealModule

let RevealJs: Component

let restoreRevealJs: () => void

/**
 * Client config of the plugin
 *
 * 插件的客户端配置
 */
const clientConfig = {
  enhance: ({
    app,
  }: {
    app: Parameters<typeof injectRevealJsConfig>[0]
  }): void => injectRevealJsConfig(app),
}

/**
 * Create a reveal.js class that records its lifecycle
 *
 * 创建记录生命周期的 reveal.js 类
 *
 * @param events - Lifecycle event collector / 生命周期事件收集器
 * @param id - Instance id / 实例 id
 * @param error - Error thrown by `initialize()` / `initialize()` 抛出的错误
 * @param pending - Promise awaited by `initialize()` / `initialize()` 等待的
 *   Promise
 * @returns The reveal.js class / reveal.js 类
 */
const createRevealClass = (
  events: string[],
  id: number,
  error?: Error,
  pending?: Promise<void>,
): new () => { initialize: () => Promise<void>; destroy: () => void } =>
  class {
    initialized = false

    constructor() {
      events.push(`create:${id}`)
    }

    async initialize(): Promise<void> {
      events.push(`init-start:${id}`)

      await (pending ?? Promise.resolve())

      if (error) throw error

      events.push(`init-end:${id}`)

      this.initialized = true
    }

    destroy(): void {
      events.push(`destroy:${id}`)

      this.initialized = false
    }
  }

/**
 * Mount a host component that renders `RevealJs` as page content
 *
 * 挂载一个作为页面内容渲染 `RevealJs` 的宿主组件
 *
 * @param code - Presentation code / 幻灯片代码
 * @returns The mounted wrapper and its unmount function / 挂载后的 wrapper 与卸载函数
 */
const mountHost = async (
  code: Ref<string>,
): Promise<{ unmount: () => void; wrapper: VueWrapper }> => {
  const Host: Component = defineComponent({
    name: 'RevealJsHost',
    setup: () => (): VNode => h(RevealJs, { code: code.value }),
  })

  const wrapper = await mountVuePress({
    clientConfigs: [clientConfig],
    content: Host,
  })

  let mounted = true

  const unmount = (): void => {
    if (!mounted) return

    mounted = false
    wrapper.unmount()
  }

  // a failed assertion must not leave a mounted component behind
  onTestFinished(unmount)

  await flushPromises()

  return { unmount, wrapper }
}

describe('reveal.js initialization', () => {
  beforeAll(async () => {
    loadRevealJs = (): unknown[] => []

    restoreRevealJs = stubTempModule('revealjs', {
      useRevealJs: () => loadRevealJs(),
    })

    ;({ RevealJs } = await import('../../src/client/components/RevealJs.js'))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(() => {
    restoreRevealJs()
  })

  it('should destroy the previous instance before creating a new one', async () => {
    const events: string[] = []
    let count = 0

    loadRevealJs = (): unknown[] => {
      count += 1

      return [createRevealClass(events, count)]
    }

    const code = ref(encodeData('slide 1'))
    const { unmount } = await mountHost(code)

    expect(events).toStrictEqual(['create:1', 'init-start:1', 'init-end:1'])

    code.value = encodeData('slide 2')

    await flushPromises()

    expect(events).toStrictEqual([
      'create:1',
      'init-start:1',
      'init-end:1',
      'destroy:1',
      'create:2',
      'init-start:2',
      'init-end:2',
    ])

    unmount()

    await flushPromises()

    // the current instance is destroyed exactly once on unmount
    expect(events).toStrictEqual([
      'create:1',
      'init-start:1',
      'init-end:1',
      'destroy:1',
      'create:2',
      'init-start:2',
      'init-end:2',
      'destroy:2',
    ])
  })

  it('should rebuild the slides when the code changes after reveal.js parsed them', async () => {
    const parsedMarkdown: (string | undefined)[] = []

    loadRevealJs = (): unknown[] => [
      class {
        initialized = false

        constructor(private readonly container: HTMLElement) {}

        async initialize(): Promise<void> {
          // reveal.js reads the inline markdown and replaces the section
          const markdownSection = this.container.querySelector(
            'section[data-markdown]',
          )
          parsedMarkdown.push(markdownSection?.textContent)

          const section = this.container.querySelector('section[data-markdown]')
          const parsed = document.createElement('section')
          parsed.dataset.markdownParsed = ''
          parsed.textContent = 'parsed slides'
          section?.replaceWith(parsed)
          this.initialized = true

          await Promise.resolve()
        }

        destroy(): void {
          this.initialized = false
        }
      },
    ]

    const code = ref(encodeData('# Slide 1'))
    await mountHost(code)

    expect(parsedMarkdown[0]).toContain('Slide 1')

    code.value = encodeData('# Slide 2')

    await flushPromises()

    // the previous instance replaced the section with the parsed slides, so
    // the markdown template must be rendered again before the next parse
    expect(parsedMarkdown).toHaveLength(2)
    expect(parsedMarkdown[1]).toContain('Slide 2')
    expect(parsedMarkdown[1]).not.toContain('Slide 1')
  })

  it('should serialize initializations and destroy a stale instance before starting the next', async () => {
    const events: string[] = []
    const resolveInitializations: (() => void)[] = []
    let count = 0

    loadRevealJs = (): unknown[] => {
      count += 1

      const pending = new Promise<void>((resolve) => {
        resolveInitializations.push(resolve)
      })

      return [createRevealClass(events, count, undefined, pending)]
    }

    const code = ref(encodeData('slide 1'))
    await mountHost(code)

    expect(events).toStrictEqual(['create:1', 'init-start:1'])

    code.value = encodeData('slide 2')

    await flushPromises()

    // the second initialization is queued, so the newer instance must not be
    // constructed while the previous initialization is still running
    expect(events).toStrictEqual(['create:1', 'init-start:1'])

    // the stale instance settles first and is destroyed before the newer
    // instance starts initializing
    resolveInitializations[0]()

    await flushPromises()

    expect(events).toStrictEqual([
      'create:1',
      'init-start:1',
      'init-end:1',
      'destroy:1',
      'create:2',
      'init-start:2',
    ])

    resolveInitializations[1]()

    await flushPromises()

    expect(events).toStrictEqual([
      'create:1',
      'init-start:1',
      'init-end:1',
      'destroy:1',
      'create:2',
      'init-start:2',
      'init-end:2',
    ])
  })

  it('should not construct a stale instance whose module load is superseded', async () => {
    const events: string[] = []
    const resolvers: ((value: unknown[]) => void)[] = []

    loadRevealJs = (): Promise<unknown[]> =>
      new Promise<unknown[]>((resolve) => {
        resolvers.push(resolve)
      })

    const code = ref(encodeData('slide 1'))
    const { unmount } = await mountHost(code)

    expect(resolvers).toHaveLength(1)

    code.value = encodeData('slide 2')

    await flushPromises()

    // the second initialization is queued behind the first
    expect(resolvers).toHaveLength(1)
    expect(events).toStrictEqual([])

    // the first module load finishes after it was superseded: it must return
    // without constructing an instance and let the queued one continue
    resolvers[0]([createRevealClass(events, 1)])

    await flushPromises()

    expect(resolvers).toHaveLength(2)
    expect(events).toStrictEqual([])

    resolvers[1]([createRevealClass(events, 2)])

    await flushPromises()

    expect(events).toStrictEqual(['create:2', 'init-start:2', 'init-end:2'])

    unmount()

    await flushPromises()

    // only the newer instance is destroyed on unmount
    expect(events).toStrictEqual([
      'create:2',
      'init-start:2',
      'init-end:2',
      'destroy:2',
    ])
  })

  it('should reset the loading state when the module fails to load', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    loadRevealJs = (): Promise<unknown[]> =>
      Promise.reject(new Error('failed to load reveal.js'))

    const code = ref(encodeData('slide 1'))
    const { wrapper } = await mountHost(code)

    // the loading icon is removed after the failure instead of staying forever
    expect(wrapper.find('.vp-reveal').element.children).toHaveLength(1)
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('Failed to initialize'),
      expect.any(Error),
    )
  })

  it('should destroy the instance when initialization fails', async () => {
    const events: string[] = []
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    loadRevealJs = (): unknown[] => [
      createRevealClass(events, 1, new Error('failed to initialize')),
    ]

    const code = ref(encodeData('slide 1'))
    const { wrapper } = await mountHost(code)

    // a failed instance is not tracked, so it must be destroyed on site
    expect(events).toStrictEqual(['create:1', 'init-start:1', 'destroy:1'])

    // the loading icon is removed after the failure instead of staying forever
    expect(wrapper.find('.vp-reveal').element.children).toHaveLength(1)
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('Failed to initialize'),
      expect.any(Error),
    )
  })
})
