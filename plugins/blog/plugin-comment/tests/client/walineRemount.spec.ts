// @vitest-environment happy-dom

import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'

import type { CommentPluginOptions } from '../../src/node/index.js'
import { commentPlugin } from '../../src/node/index.js'

const mocks = vi.hoisted(() => ({
  mounted: 0,
  unmounted: 0,
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@waline/client/component', async () => {
  const {
    defineComponent: define,
    h: createElement,
    onBeforeUnmount: beforeUnmount,
  } = await import('vue')

  const WalineStub = define({
    name: 'WalineStub',
    inheritAttrs: false,
    props: {
      path: {
        type: String,
        default: '',
      },
    },
    setup(props): () => VNode {
      mocks.mounted += 1

      beforeUnmount(() => {
        mocks.unmounted += 1
      })

      return (): VNode =>
        createElement(
          'div',
          { 'class': 'waline-stub', 'data-path': props.path },
          [createElement('input', { class: 'waline-input' })],
        )
    },
  })

  return { Waline: WalineStub }
})

interface MountedWaline {
  cleanup: () => Promise<void>
  identifier: Ref<string>
  root: Element
}

const findStub = (root: Element): HTMLElement | null =>
  root.querySelector<HTMLElement>('.waline-stub')

/**
 * Mount the waline comment component inside a host that can change its
 * identifier, so that a reactive update can be triggered from the test
 *
 * @param options - The comment plugin options / 评论插件配置
 * @returns The host state of the mounted component / 挂载后的宿主状态
 */
const mountWaline = async (
  options: CommentPluginOptions,
): Promise<MountedWaline> => {
  const app = await createTestApp({ plugins: [commentPlugin(options)] })
  const restore = stubClientDefines(await collectClientDefines(app))

  try {
    vi.resetModules()

    const [
      { mountVuePress },
      { injectCommentConfig },
      { defineClientConfig },
      { default: WalineComment },
    ] = await Promise.all([
      import('@vuepress/test-utils/client'),
      import('../../src/client/helpers/index.js'),
      import('vuepress/client'),
      import('../../src/client/components/WalineComment.js'),
    ])

    const clientConfig = defineClientConfig({
      enhance: ({ app: vueApp }): void => {
        injectCommentConfig(vueApp)
      },
    })

    const identifier = ref('/page/')

    const host = defineComponent({
      name: 'WalineHost',
      setup: (): (() => VNode) => () =>
        h(WalineComment, { identifier: identifier.value }),
    })

    const wrapper = await mountVuePress({
      clientConfigs: [clientConfig],
      page: { path: '/page/', title: 'Page' },
      rootComponent: host,
      site: { lang: 'en-US', title: 'Site' },
    })

    // Let the async component resolve its loader
    const root = wrapper.element as Element

    await vi.waitFor(() => {
      expect(findStub(root)).not.toBeNull()
    })

    return {
      cleanup: async (): Promise<void> => {
        wrapper.unmount()
        await nextTick()
        restore()
        app.cleanup()
      },
      identifier,
      root,
    }
  } catch (err) {
    restore()
    app.cleanup()
    throw err
  }
}

describe('waline comment component', () => {
  it('should keep the mounted waline instance when the identifier changes', async () => {
    mocks.mounted = 0
    mocks.unmounted = 0

    const { cleanup, identifier, root } = await mountWaline({
      provider: 'Waline',
      serverURL: 'https://waline.example.com',
      pageview: false,
      delay: 0,
    })

    try {
      const waline = findStub(root)!
      const input = waline.querySelector<HTMLInputElement>('.waline-input')!

      // Simulate the user typing a comment
      input.value = 'a draft comment'

      expect(mocks.mounted).toBe(1)
      expect(waline.dataset.path).toBe('/page/')

      identifier.value = '/another-page/'
      await nextTick()
      await flushPromises()
      await nextTick()

      // The async component identity must stay stable, so waline is neither
      // unmounted nor set up again, the new identifier reaches it as a prop,
      // and the typed text survives
      expect(mocks.unmounted).toBe(0)
      expect(mocks.mounted).toBe(1)
      expect(findStub(root)).toBe(waline)
      expect(waline.dataset.path).toBe('/another-page/')
      expect(root.querySelector<HTMLInputElement>('.waline-input')!.value).toBe(
        'a draft comment',
      )
    } finally {
      await cleanup()
    }
  })
})
