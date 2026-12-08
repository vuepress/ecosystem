// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Component, Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'

import type { CommentPluginOptions } from '../../src/node/index.js'
import { commentPlugin } from '../../src/node/index.js'
import type { TwikooOptions, WalineOptions } from '../../src/shared/index.js'

interface MockArtalkInstance {
  destroy: () => void
  on: () => void
  reload: () => void
  setDarkMode: () => void
  update: () => void
}

const mocks = vi.hoisted(() => ({
  artalkDestroy: vi.fn<() => void>(),
  artalkInit: vi.fn<(options: Record<string, unknown>) => MockArtalkInstance>(),
  pageviewAbort: vi.fn<() => void>(),
  pageviewCount: vi.fn<(options: Record<string, unknown>) => () => void>(),
  twikooInit: vi.fn<(options: Record<string, unknown>) => Promise<void>>(),
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('artalk/dist/Artalk.mjs', () => ({
  default: { init: mocks.artalkInit },
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('twikoo', () => ({ init: mocks.twikooInit }))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@waline/client/pageview', () => ({
  pageviewCount: mocks.pageviewCount,
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@waline/client/component', () => ({
  Waline: { name: 'Waline', render: (): null => null },
}))

type Provider = 'Artalk' | 'Twikoo' | 'Waline'

const componentLoaders: Record<
  Provider,
  () => Promise<{ default: Component }>
> = {
  Artalk: () => import('../../src/client/components/ArtalkComment.js'),
  Twikoo: () => import('../../src/client/components/TwikooComment.js'),
  Waline: () => import('../../src/client/components/WalineComment.js'),
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

interface MountCommentOptions {
  identifier?: Ref<string>
  options: CommentPluginOptions
  optionsRef?: Ref<CommentPluginOptions>
}

interface MountedComment {
  cleanup: () => void
  wrapper: VueWrapper
}

/**
 * Mount a comment provider component with the options a real plugin passes to
 * the client
 *
 * The component is imported only after the test stubs the client defines and
 * resets the module registry, because the provider components read the comment
 * options at module scope.
 *
 * @param provider - The comment provider / 评论服务
 * @param mountOptions - The mount options / 挂载选项
 * @returns The mounted wrapper and a cleanup function / 挂载后的 wrapper 与清理函数
 */
const mountComment = async (
  provider: Provider,
  mountOptions: MountCommentOptions,
): Promise<MountedComment> => {
  const { identifier = ref('/page/'), options, optionsRef } = mountOptions
  const app = await createTestApp({ plugins: [commentPlugin(options)] })
  const restore = stubClientDefines(await collectClientDefines(app))

  try {
    vi.resetModules()

    const [
      { mountVuePress },
      helpers,
      { defineClientConfig },
      { default: commentComponent },
    ] = await Promise.all([
      import('@vuepress/test-utils/client'),
      import('../../src/client/helpers/index.js'),
      import('vuepress/client'),
      componentLoaders[provider](),
    ])

    const clientConfig = defineClientConfig({
      enhance: ({ app: vueApp }) => {
        helpers.injectCommentConfig(vueApp)

        if (!optionsRef) return

        switch (provider) {
          case 'Artalk': {
            helpers.defineArtalkConfig(optionsRef)
            break
          }

          case 'Twikoo': {
            helpers.defineTwikooConfig(optionsRef as Ref<TwikooOptions>)
            break
          }

          case 'Waline': {
            helpers.defineWalineConfig(optionsRef as Ref<WalineOptions>)
            break
          }

          default: {
            break
          }
        }
      },
    })

    const wrapper = await mountVuePress({
      clientConfigs: [clientConfig],
      page: { path: identifier.value, title: 'Page' },
      rootComponent: defineComponent({
        name: 'CommentWrapper',
        setup: (): (() => VNode) => () =>
          h(commentComponent, { identifier: identifier.value }),
      }),
      site: { lang: 'en-US', title: 'Site' },
    })

    return {
      cleanup: (): void => {
        restore()
        app.cleanup()
      },
      wrapper,
    }
  } catch (err) {
    restore()
    app.cleanup()
    throw err
  }
}

const resetMocks = (): void => {
  vi.clearAllMocks()

  mocks.artalkInit.mockReturnValue({
    destroy: mocks.artalkDestroy,
    on: vi.fn<() => void>(),
    reload: vi.fn<() => void>(),
    setDarkMode: vi.fn<() => void>(),
    update: vi.fn<() => void>(),
  })
  mocks.twikooInit.mockResolvedValue(undefined)
  mocks.pageviewCount.mockReturnValue(mocks.pageviewAbort)
}

describe('comment lifecycle', () => {
  it('should not initialize artalk after the component is unmounted', async () => {
    resetMocks()

    const { cleanup, wrapper } = await mountComment('Artalk', {
      options: {
        provider: 'Artalk',
        server: 'https://artalk.example.com',
        delay: 30,
      },
    })

    try {
      wrapper.unmount()
      await sleep(80)

      expect(mocks.artalkInit).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should keep only the last artalk instance when the options change quickly', async () => {
    resetMocks()

    const options = shallowRef<CommentPluginOptions>({
      provider: 'Artalk',
      server: 'https://first.example.com',
      delay: 30,
    })
    const { cleanup, wrapper } = await mountComment('Artalk', {
      options: options.value,
      optionsRef: options,
    })

    try {
      options.value = {
        provider: 'Artalk',
        server: 'https://second.example.com',
        delay: 30,
      }
      await nextTick()
      await sleep(100)

      expect(mocks.artalkInit).toHaveBeenCalledTimes(1)
      expect(mocks.artalkInit.mock.calls[0]?.[0]).toMatchObject({
        server: 'https://second.example.com',
      })
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should not initialize twikoo after the component is unmounted', async () => {
    resetMocks()

    const { cleanup, wrapper } = await mountComment('Twikoo', {
      options: {
        provider: 'Twikoo',
        envId: 'https://twikoo.example.com',
        delay: 30,
      },
    })

    try {
      wrapper.unmount()
      await sleep(80)

      expect(mocks.twikooInit).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should initialize twikoo only once with the last identifier', async () => {
    resetMocks()

    const identifier = ref('/page/')
    const { cleanup, wrapper } = await mountComment('Twikoo', {
      identifier,
      options: {
        provider: 'Twikoo',
        envId: 'https://twikoo.example.com',
        delay: 30,
      },
    })

    try {
      identifier.value = '/next/'
      await nextTick()
      await sleep(100)

      expect(mocks.twikooInit).toHaveBeenCalledTimes(1)
      expect(mocks.twikooInit.mock.calls[0]?.[0]).toMatchObject({
        path: '/next/',
      })
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should not count pageviews after the component is unmounted', async () => {
    resetMocks()

    const { cleanup, wrapper } = await mountComment('Waline', {
      options: {
        provider: 'Waline',
        serverURL: 'https://waline.example.com',
        delay: 30,
      },
    })

    try {
      wrapper.unmount()
      await sleep(80)

      expect(mocks.pageviewCount).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should abort the pageview count when the component is unmounted', async () => {
    resetMocks()

    const { cleanup, wrapper } = await mountComment('Waline', {
      options: {
        provider: 'Waline',
        serverURL: 'https://waline.example.com',
        delay: 5,
      },
    })

    try {
      await sleep(50)

      expect(mocks.pageviewCount).toHaveBeenCalledTimes(1)

      wrapper.unmount()

      expect(mocks.pageviewAbort).toHaveBeenCalledTimes(1)
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })

  it('should count pageviews only once with the last identifier', async () => {
    resetMocks()

    const identifier = ref('/page/')
    const { cleanup, wrapper } = await mountComment('Waline', {
      identifier,
      options: {
        provider: 'Waline',
        serverURL: 'https://waline.example.com',
        delay: 30,
      },
    })

    try {
      identifier.value = '/next/'
      await nextTick()
      await sleep(100)

      expect(mocks.pageviewCount).toHaveBeenCalledTimes(1)
      expect(mocks.pageviewCount.mock.calls[0]?.[0]).toMatchObject({
        path: '/next/',
      })
    } finally {
      wrapper.unmount()
      cleanup()
    }
  })
})
