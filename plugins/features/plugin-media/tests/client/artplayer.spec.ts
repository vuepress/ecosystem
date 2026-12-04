// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the Artplayer stub must be registered before the component import, and the stubs are restored after the tests
import type { VueWrapper } from '@vue/test-utils'
import { stubClientDefines, stubModule } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

/** Options that Artplayer receives, captured by the stub */
const initOptionsList: Record<string, unknown>[] = []

/** Stub of the Artplayer entry, which records the options it receives */
class FakeArtPlayer {
  readonly video = { setAttribute: vi.fn<(...args: unknown[]) => void>() }

  readonly destroy = vi.fn<() => void>()

  constructor(options: Record<string, unknown>) {
    initOptionsList.push(options)
  }

  on = vi.fn<(...args: unknown[]) => void>()
}

let ArtPlayer: Component
let restoreDefines: () => void
let restoreModule: () => void

/**
 * Mount `ArtPlayer` with props
 *
 * @param props - Props to pass / 要传入的 props
 * @returns The mounted wrapper / 挂载后的 wrapper
 */
const mountArtPlayer = (props: Record<string, unknown>): Promise<VueWrapper> =>
  mountVuePress({
    rootComponent: defineComponent({
      name: 'ArtPlayerFixture',
      setup: () => (): ReturnType<typeof h> => h(ArtPlayer, props),
    }),
  })

describe('art player', () => {
  beforeAll(async () => {
    restoreDefines = stubClientDefines({ ART_PLAYER_OPTIONS: {} })
    restoreModule = stubModule('@temp/media/artplayer.js', {
      default: FakeArtPlayer,
      i18n: {},
    })

    // The generated module has to be stubbed before the component is transformed
    ;({ ArtPlayer } = await import('../../src/client/components/ArtPlayer.js'))
  })

  beforeEach(() => {
    initOptionsList.length = 0
  })

  afterAll(() => {
    restoreModule()
    restoreDefines()
  })

  it('should resolve a relative poster from the site root', async () => {
    const wrapper = await mountArtPlayer({
      src: '/media/a.mp4',
      poster: 'cover.png',
    })

    await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

    expect(initOptionsList[0].poster).toBe('/cover.png')

    wrapper.unmount()
  })

  it('should resolve a relative poster from the config', async () => {
    const wrapper = await mountArtPlayer({
      src: '/media/a.mp4',
      config: { poster: 'config.png' },
    })

    await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

    expect(initOptionsList[0].poster).toBe('/config.png')

    wrapper.unmount()
  })

  it('should prefer the poster prop over the config', async () => {
    const wrapper = await mountArtPlayer({
      src: '/media/a.mp4',
      poster: 'cover.png',
      config: { poster: 'config.png' },
    })

    await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

    expect(initOptionsList[0].poster).toBe('/cover.png')

    wrapper.unmount()
  })

  it('should resolve a relative poster from the plugin options', async () => {
    const previousOptions: unknown = Reflect.get(
      globalThis,
      'ART_PLAYER_OPTIONS',
    )

    Reflect.set(globalThis, 'ART_PLAYER_OPTIONS', { poster: 'plugin.png' })

    try {
      const wrapper = await mountArtPlayer({ src: '/media/a.mp4' })

      await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

      expect(initOptionsList[0].poster).toBe('/plugin.png')

      wrapper.unmount()
    } finally {
      Reflect.set(globalThis, 'ART_PLAYER_OPTIONS', previousOptions)
    }
  })

  it('should keep an http poster unchanged', async () => {
    const wrapper = await mountArtPlayer({
      src: '/media/a.mp4',
      poster: 'https://example.com/cover.png',
    })

    await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

    expect(initOptionsList[0].poster).toBe('https://example.com/cover.png')

    wrapper.unmount()
  })

  it('should not pass an undefined poster to Artplayer', async () => {
    const wrapper = await mountArtPlayer({ src: '/media/a.mp4' })

    await vi.waitFor(() => expect(initOptionsList).toHaveLength(1))

    expect(initOptionsList[0]).not.toHaveProperty('poster')

    wrapper.unmount()
  })
})
