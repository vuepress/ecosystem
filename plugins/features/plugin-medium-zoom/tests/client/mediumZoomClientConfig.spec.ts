// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type {
  mountVuePress as mountVuePressFn,
  renderVuePress as renderVuePressFn,
} from '@vuepress/test-utils/client'
import type mediumZoomDefault from 'medium-zoom'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'
import type { ClientConfig } from 'vuepress/client'

import type { MediumZoomPluginOptions } from '../../src/node/index.js'
import { mediumZoomPlugin } from '../../src/node/index.js'

interface ZoomMock {
  attach: Mock<(selector?: string) => void>
  detach: Mock<() => void>
  refresh: Mock<(selector?: string) => void>
}

vi.mock(
  import('medium-zoom'),
  () =>
    ({
      default: vi.fn<() => ZoomMock>(() => ({
        attach: vi.fn<(selector?: string) => void>(),
        detach: vi.fn<() => void>(),
        refresh: vi.fn<(selector?: string) => void>(),
      })),
    }) as unknown as Partial<{ default: typeof mediumZoomDefault }>,
)

interface LoadedClient {
  clientConfig: ClientConfig
  mediumZoom: Mock<() => ZoomMock>
  mountVuePress: typeof mountVuePressFn
  renderVuePress: typeof renderVuePressFn
  /** Probe that renders whether the composable resolved a zoom instance */
  zoomProbe: Component
}

const withZoomOptions: MediumZoomPluginOptions = {
  selector: 'img.zoomable',
  zoomOptions: { margin: 10 },
}

const withEmptySelector: MediumZoomPluginOptions = { selector: '' }

const loadedClients = new Map<string, Promise<LoadedClient>>()

const createClient = async (
  options: MediumZoomPluginOptions,
): Promise<LoadedClient> => {
  const app = await createTestApp({ plugins: [mediumZoomPlugin(options)] })
  const restore = stubClientDefines(await collectClientDefines(app))

  // The client config reads the defines at module scope, so everything that
  // depends on it must be imported after the defines are stubbed.
  vi.resetModules()

  try {
    const { mountVuePress, renderVuePress } =
      await import('@vuepress/test-utils/client')
    const { default: clientConfig } = await import('../../src/client/config.js')
    const { useMediumZoom } =
      await import('../../src/client/composables/index.js')
    const { default: mediumZoom } = await import('medium-zoom')

    // The probe has to use the composable of the same module generation as the
    // client config, otherwise it injects with a different injection key.
    const zoomProbe: Component = defineComponent({
      name: 'ZoomProbe',
      setup() {
        const zoom = useMediumZoom()

        return () =>
          h('div', { class: 'zoom-probe' }, zoom ? 'instance' : 'null')
      },
    })

    return {
      clientConfig,
      mediumZoom: mediumZoom as unknown as Mock<() => ZoomMock>,
      mountVuePress,
      renderVuePress,
      zoomProbe,
    }
  } finally {
    restore()
  }
}

/**
 * Load the client modules once per option set, sharing the module registry
 *
 * @param options - Plugin options to resolve the client config with /
 *   用于解析客户端配置的插件选项
 * @returns The loaded client modules / 加载好的客户端模块
 */
const loadClient = (
  options: MediumZoomPluginOptions,
): Promise<LoadedClient> => {
  const key = JSON.stringify(options)
  let client = loadedClients.get(key)

  if (!client) {
    client = createClient(options)
    loadedClients.set(key, client)
  }

  return client
}

describe('medium zoom client config', () => {
  it('should create the zoom instance with the resolved zoom options', async () => {
    const { clientConfig, mediumZoom, mountVuePress } =
      await loadClient(withZoomOptions)

    mediumZoom.mockClear()

    await mountVuePress({ clientConfigs: [clientConfig], content: '<p>hi</p>' })
    await flushPromises()

    expect(mediumZoom).toHaveBeenCalledWith({ margin: 10 })
  })

  it('should refresh the zoom with the resolved selector', async () => {
    const { clientConfig, mediumZoom, mountVuePress } =
      await loadClient(withZoomOptions)

    await mountVuePress({ clientConfigs: [clientConfig], content: '<p>hi</p>' })
    await flushPromises()

    const zoom = mediumZoom.mock.results.at(-1)!.value as ZoomMock

    zoom.refresh()

    expect(zoom.detach).toHaveBeenCalledWith()
    expect(zoom.attach).toHaveBeenCalledWith('img.zoomable')
  })

  it('should provide the zoom instance to the composable', async () => {
    const { clientConfig, mountVuePress, zoomProbe } =
      await loadClient(withZoomOptions)

    const wrapper = await mountVuePress({
      clientConfigs: [clientConfig],
      rootComponent: zoomProbe,
    })

    expect(wrapper.find('.zoom-probe').text()).toBe('instance')
  })

  it('should not create a zoom instance in SSR', async () => {
    const { clientConfig, mediumZoom, renderVuePress } =
      await loadClient(withZoomOptions)

    mediumZoom.mockClear()

    const html = await renderVuePress({
      clientConfigs: [clientConfig],
      content: '<p>hi</p>',
    })

    expect(html).toContain('hi')
    expect(mediumZoom).not.toHaveBeenCalled()
  })

  it('should return null from the composable in SSR', async () => {
    const { clientConfig, renderVuePress, zoomProbe } =
      await loadClient(withZoomOptions)

    const html = await renderVuePress({
      clientConfigs: [clientConfig],
      rootComponent: zoomProbe,
    })

    expect(html).toContain('>null<')
  })

  it('should throw when the composable is used without a provider', async () => {
    const { mountVuePress, zoomProbe } = await loadClient(withZoomOptions)

    // Vue warns about the missing injection while the failed setup makes it
    // warn about the missing render function as well, so keep both out of the
    // output and assert the injection warning instead
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      await expect(mountVuePress({ rootComponent: zoomProbe })).rejects.toThrow(
        'useMediumZoom() is called without provider.',
      )

      expect(
        warn.mock.calls.some(([message]) =>
          String(message).includes('injection "Symbol(mediumZoom)" not found'),
        ),
      ).toBe(true)
    } finally {
      warn.mockRestore()
    }
  })
})

describe('medium zoom client config with an empty selector', () => {
  it('should mount without creating a zoom instance', async () => {
    const { clientConfig, mediumZoom, mountVuePress } =
      await loadClient(withEmptySelector)

    mediumZoom.mockClear()

    const wrapper = await mountVuePress({
      clientConfigs: [clientConfig],
      content: '<p>hi</p>',
    })

    expect(wrapper.html()).toContain('hi')
    expect(mediumZoom).not.toHaveBeenCalled()
  })

  it('should not throw on content updates', async () => {
    const { clientConfig, mountVuePress } = await loadClient(withEmptySelector)

    const wrapper = await mountVuePress({
      clientConfigs: [clientConfig],
      content: '<p>hi</p>',
      routes: {
        '/other/': {
          component: defineComponent({
            setup: () => (): ReturnType<typeof h> => h('p', 'other'),
          }),
        },
      },
    })

    await wrapper.vm.$router.push('/other/')
    await flushPromises()

    expect(wrapper.html()).toContain('other')
  })
})
