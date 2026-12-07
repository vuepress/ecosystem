// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the EmbedPDF stub must be registered before the component import, and the stubs are restored after the tests
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { stubClientDefines, stubModule } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h, onUnmounted, reactive } from 'vue'

/**
 * Snapshots of the configs that the stub EmbedPDF viewer received, in mount
 * order
 */
const configList: Record<string, unknown>[] = []

/** Configs that the stub EmbedPDF viewer received, by reference, in mount order */
const receivedConfigs: Record<string, unknown>[] = []

/**
 * Mutate the config that the next stub viewer receives
 *
 * It simulates the real viewer normalizing its own options during init.
 *
 * 修改下一个桩查看器收到的配置
 *
 * 用于模拟真实查看器在初始化时规范化自身选项。
 */
let normalizeConfig: ((config: Record<string, unknown>) => void) | null = null

/** Number of stub viewers that are currently mounted */
// oxlint-disable-next-line vitest/require-hook -- the stub resets the counter with the mounted viewers, not in a hook
let activeViewers = 0

/**
 * Stub of the EmbedPDF viewer
 *
 * The real viewer reads its config once on mount and ignores later changes, so
 * the stub captures the config it receives in `setup()` as well.
 *
 * EmbedPDF 查看器桩
 *
 * 真实查看器只在挂载时读取一次配置，忽略之后的变更，因此桩也在 `setup()` 中记录收到的配置。
 */
const FakePDFViewer = defineComponent({
  name: 'FakePDFViewer',

  props: {
    config: {
      type: Object,
      default: () => ({}),
    },
  },

  setup(props) {
    const config = props.config as Record<string, unknown>

    receivedConfigs.push(config)

    // The stub plays the viewer, which may normalize the config it receives
    if (normalizeConfig) {
      const normalize = normalizeConfig

      normalizeConfig = null
      normalize(config)
    }

    // The real viewer reads the config once, so the stub keeps a snapshot of
    // what the instance received, which later mutations must not change
    configList.push(
      // The config may hold reactive proxies, which `structuredClone()` rejects
      // oxlint-disable-next-line unicorn/prefer-structured-clone
      JSON.parse(JSON.stringify(config)) as Record<string, unknown>,
    )
    activeViewers += 1

    onUnmounted(() => {
      activeViewers -= 1
    })

    return (): ReturnType<typeof h> => h('div', { class: 'fake-pdf-viewer' })
  },
})

/** Props of the fixture, which the tests can change after mounting */
interface FixtureProps {
  src: string
  config?: Record<string, unknown>
}

/** Wrappers mounted by the current test, unmounted afterwards */
const wrappers: VueWrapper[] = []

let PDFViewer: Component
let restoreDefines: () => void
let restoreModule: () => void

/**
 * Mount `PDFViewer` with reactive props
 *
 * 用响应式 props 挂载 `PDFViewer`
 *
 * @param props - Reactive props of the component / 组件的响应式 props
 * @returns The mounted wrapper / 挂载后的 wrapper
 */
const mountPDFViewer = async (props: FixtureProps): Promise<VueWrapper> => {
  const wrapper = await mountVuePress({
    rootComponent: defineComponent({
      name: 'PDFViewerFixture',
      setup: () => (): ReturnType<typeof h> => h(PDFViewer, props),
    }),
  })

  wrappers.push(wrapper)

  return wrapper
}

describe('pdf viewer', () => {
  beforeAll(async () => {
    restoreDefines = stubClientDefines({ PDF_LOCALES: [], PDF_OPTIONS: {} })
    restoreModule = stubModule('@embedpdf/vue-pdf-viewer', {
      PDFViewer: FakePDFViewer,
    })

    // The stubbed module has to be registered before the component is imported
    ;({ PDFViewer } = await import('../../src/client/components/PDFViewer.js'))
  })

  beforeEach(() => {
    configList.length = 0
    receivedConfigs.length = 0
    normalizeConfig = null
    activeViewers = 0
  })

  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  })

  afterAll(() => {
    restoreModule()
    restoreDefines()
  })

  it('should pass the resolved source to the viewer', async () => {
    await mountPDFViewer({ src: '/files/a.pdf' })

    await vi.waitFor(() => expect(configList).toHaveLength(1))

    // The source is resolved against the site base
    expect(configList[0].src).toBe('/files/a.pdf')
  })

  it('should rebuild the viewer when the source changes', async () => {
    const props = reactive<FixtureProps>({ src: '/files/a.pdf' })

    await mountPDFViewer(props)
    await vi.waitFor(() => expect(configList).toHaveLength(1))

    props.src = '/files/b.pdf'

    await vi.waitFor(() => expect(configList).toHaveLength(2))

    expect(configList[1].src).toBe('/files/b.pdf')
    // The previous viewer is unmounted, so only one is alive
    expect(activeViewers).toBe(1)
  })

  it('should rebuild the viewer when the config changes', async () => {
    const props = reactive<FixtureProps>({
      src: '/files/a.pdf',
      config: { theme: { preference: 'light' } },
    })

    await mountPDFViewer(props)
    await vi.waitFor(() => expect(configList).toHaveLength(1))

    expect(configList[0].theme).toStrictEqual({ preference: 'light' })

    props.config = { theme: { preference: 'dark' } }

    await vi.waitFor(() => expect(configList).toHaveLength(2))

    expect(configList[1].theme).toStrictEqual({ preference: 'dark' })
    expect(activeViewers).toBe(1)
  })

  it('should rebuild the viewer when a nested config value changes', async () => {
    const props = reactive<FixtureProps>({
      src: '/files/a.pdf',
      config: { theme: { preference: 'light' } },
    })

    await mountPDFViewer(props)
    await vi.waitFor(() => expect(configList).toHaveLength(1))

    // The config object is mutated in place, which is what a reactive config
    // object does
    ;(props.config!.theme as { preference: string }).preference = 'dark'

    await vi.waitFor(() => expect(configList).toHaveLength(2))

    // The snapshot of the first viewer is not changed by the later mutation
    expect(configList[0].theme).toStrictEqual({ preference: 'light' })
    expect(configList[1].theme).toStrictEqual({ preference: 'dark' })
  })

  it('should keep the viewer when a new config object has the same content', async () => {
    const props = reactive<FixtureProps>({
      src: '/files/a.pdf',
      config: { theme: { preference: 'light' } },
    })

    await mountPDFViewer(props)
    await vi.waitFor(() => expect(configList).toHaveLength(1))

    // A parent may create a new object with the same content on every render
    props.config = { theme: { preference: 'light' } }
    await flushPromises()

    // The viewer keeps its state instead of being rebuilt
    expect(configList).toHaveLength(1)

    // An actual change after an ignored one is still detected
    props.config = { theme: { preference: 'dark' } }

    await vi.waitFor(() => expect(configList).toHaveLength(2))

    expect(configList[1].theme).toStrictEqual({ preference: 'dark' })
  })

  it('should give the viewer a copy of the config of the parent', async () => {
    const props = reactive<FixtureProps>({
      src: '/files/a.pdf',
      config: { theme: { preference: 'light' } },
    })

    // The viewer normalizes its own options during init
    normalizeConfig = (config): void => {
      ;(config.theme as { preference: string }).preference = 'dark'
    }

    await mountPDFViewer(props)
    await vi.waitFor(() => expect(configList).toHaveLength(1))
    await flushPromises()

    // The viewer received a copy instead of the objects of the parent
    expect(receivedConfigs[0]).not.toBe(props.config)
    expect(receivedConfigs[0].theme).not.toBe(props.config!.theme)

    // The change of the viewer stays in its copy: the parent state is intact
    // and the viewer is not rebuilt
    expect(props.config!.theme).toStrictEqual({ preference: 'light' })
    expect(configList).toHaveLength(1)
  })

  it('should remove the viewer when it is unmounted', async () => {
    const wrapper = await mountPDFViewer({ src: '/files/a.pdf' })

    await vi.waitFor(() => expect(activeViewers).toBe(1))

    wrapper.unmount()
    wrappers.length = 0

    // The stub viewer is destroyed with the component that owns it
    expect(activeViewers).toBe(0)
  })
})
