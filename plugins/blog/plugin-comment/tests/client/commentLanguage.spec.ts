// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import type { CommentPluginOptions } from '../../src/node/index.js'
import { commentPlugin } from '../../src/node/index.js'

type Provider = 'Giscus' | 'Twikoo'

const { twikooInit } = vi.hoisted(() => ({
  twikooInit: vi.fn<(options: { lang?: string }) => Promise<void>>(),
}))

vi.mock(import('giscus'), () => ({}))
vi.mock(import('twikoo'), () => ({ init: twikooInit }))

const providerComponents: Record<
  Provider,
  () => Promise<{ default: Component }>
> = {
  Giscus: () => import('../../src/client/components/GiscusComment.js'),
  Twikoo: () => import('../../src/client/components/TwikooComment.js'),
}

const providerOptions: Record<Provider, CommentPluginOptions> = {
  Giscus: {
    provider: 'Giscus',
    repo: 'vuepress/ecosystem',
    repoId: 'R_123',
    category: 'Comments',
    categoryId: 'DIC_123',
  },
  Twikoo: {
    provider: 'Twikoo',
    envId: 'https://twikoo.example.com',
    delay: 0,
  },
}

/**
 * Mount a comment provider component with the site language a real plugin
 * receives
 *
 * The plugin options are collected from the real plugin (`define` hook) and are
 * stubbed before the component is imported, because the comment helpers read
 * `__COMMENT_OPTIONS__` at module scope.
 *
 * @param provider - The comment provider / 评论服务
 * @param lang - The language of the site / 站点语言
 * @returns The mounted wrapper / 挂载后的 wrapper
 */
const mountComment = async (
  provider: Provider,
  lang: string,
): Promise<VueWrapper> => {
  const app = await createTestApp({
    plugins: [commentPlugin(providerOptions[provider])],
  })

  try {
    const restore = stubClientDefines(await collectClientDefines(app))

    try {
      vi.resetModules()

      const [
        { mountVuePress },
        { injectCommentConfig },
        { defineClientConfig },
        { default: commentComponent },
      ] = await Promise.all([
        import('@vuepress/test-utils/client'),
        import('../../src/client/helpers/index.js'),
        import('vuepress/client'),
        providerComponents[provider](),
      ])

      const clientConfig = defineClientConfig({
        enhance: ({ app: vueApp }) => {
          injectCommentConfig(vueApp)
        },
      })

      const wrapper = defineComponent({
        name: 'CommentWrapper',
        setup: (): (() => VNode) => () =>
          h(commentComponent, { identifier: '/page/' }),
      })

      return await mountVuePress({
        clientConfigs: [clientConfig],
        page: { path: '/page/', title: 'Page' },
        rootComponent: wrapper,
        site: { lang, title: 'Site' },
      })
    } finally {
      restore()
    }
  } finally {
    app.cleanup()
  }
}

/**
 * Read the language a provider finally receives
 *
 * @param provider - The comment provider / 评论服务
 * @param lang - The language of the site / 站点语言
 * @returns The language passed to the provider / 传给评论服务的语言
 */
const getProviderLang = async (
  provider: Provider,
  lang: string,
): Promise<string | undefined> => {
  twikooInit.mockClear()

  const wrapper = await mountComment(provider, lang)

  try {
    if (provider === 'Giscus') {
      await vi.waitFor(() => {
        expect(wrapper.find('giscus-widget').exists()).toBe(true)
      })

      return wrapper.find('giscus-widget').attributes('lang')
    }

    await vi.waitFor(() => {
      expect(twikooInit).toHaveBeenCalledTimes(1)
    })

    return twikooInit.mock.calls[0][0].lang
  } finally {
    wrapper.unmount()
  }
}

describe('comment provider languages', () => {
  it.each<[string, string]>([
    ['zh', 'zh-CN'],
    ['zh-Hans', 'zh-CN'],
    ['zh-Hant', 'zh-TW'],
    ['zh-CN', 'zh-CN'],
    ['zh-HK', 'zh-HK'],
    ['zh-TW', 'zh-TW'],
  ])('should pass %s to giscus as %s', async (lang, expected) => {
    await expect(getProviderLang('Giscus', lang)).resolves.toBe(expected)
  })

  it.each<[string, string]>([
    ['zh', 'zh-CN'],
    ['zh-Hans', 'zh-CN'],
    ['zh-Hant', 'zh-TW'],
    ['zh-CN', 'zh-CN'],
    ['zh-HK', 'zh-HK'],
    ['zh-TW', 'zh-TW'],
  ])('should pass %s to twikoo as %s', async (lang, expected) => {
    await expect(getProviderLang('Twikoo', lang)).resolves.toBe(expected)
  })
})
