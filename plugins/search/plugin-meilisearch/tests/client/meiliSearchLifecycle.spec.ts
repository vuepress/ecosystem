// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import type { ExactLocaleConfig } from '@vuepress/helper/client'
import type { createTestClient as createTestClientFn } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import type { MeiliSearch } from '../../src/client/components/MeiliSearch.js'
import type { MeiliSearchLocaleData } from '../../src/shared/index.js'

type MeiliSearchComponent = typeof MeiliSearch

type DestroySearch = () => void

const site = {
  locales: {
    '/': { lang: 'en-US' },
    '/zh/': { lang: 'zh-CN' },
    '/fr/': { lang: 'fr-FR' },
  },
}

const locales = {
  '/': { button: { buttonAriaLabel: 'Search', buttonText: 'Search' } },
  '/zh/': { button: { buttonAriaLabel: '搜索', buttonText: '搜索' } },
  '/fr/': {
    button: { buttonAriaLabel: 'Rechercher', buttonText: 'Rechercher' },
  },
} as unknown as ExactLocaleConfig<MeiliSearchLocaleData>

const options = {
  apiKey: 'API_KEY',
  host: 'https://ms.example.com',
  indexUid: 'docs',
}

const routes = {
  '/zh/': { pageData: { lang: 'zh-CN', path: '/zh/' } },
  '/fr/': { pageData: { lang: 'fr-FR', path: '/fr/' } },
}

/**
 * Wait for the mocked SDK module to be loaded and evaluated
 *
 * The mocked dynamic import resolves over more than one macrotask, which
 * `flushPromises` alone does not flush.
 *
 * @returns A promise resolved once the import had a chance to settle /
 *   导入有机会完成后的 Promise
 */
const flushImport = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })
  await flushPromises()
}

/**
 * Mount the MeiliSearch component in a test client
 *
 * The SDK module is mocked, and its factory is delayed by `importGate` so that
 * a test can control when the dynamic import resolves.
 *
 * @param docsearch - The mocked SDK factory / 模拟的 SDK 工厂
 * @param importGate - A promise the SDK import waits for / SDK 导入等待的 Promise
 * @returns The mounted wrapper and its test client / 挂载后的 wrapper 与测试客户端
 */
const createSearchClient = async (
  docsearch: (options: Record<string, unknown>) => DestroySearch,
  importGate: Promise<void> = Promise.resolve(),
): Promise<{
  client: Awaited<ReturnType<typeof createTestClientFn>>
  wrapper: VueWrapper
}> => {
  vi.resetModules()
  // The factory depends on the current test, so the module is mocked per test
  // oxlint-disable-next-line vitest/prefer-import-in-mock
  vi.doMock('meilisearch-docsearch', async () => {
    await importGate

    return { default: docsearch, docsearch }
  })

  const { createTestClient } = await import('@vuepress/test-utils/client')
  const { MeiliSearch } =
    await import('../../src/client/components/MeiliSearch.js')

  const host = (component: MeiliSearchComponent): Component =>
    defineComponent({
      name: 'MeiliSearchHost',
      setup: (): (() => VNode) => () => h(component, { locales, options }),
    })

  const client = await createTestClient({
    page: { lang: 'en-US', path: '/' },
    rootComponent: host(MeiliSearch),
    routes,
    site,
  })

  return { client, wrapper: await client.mount({ attachTo: document.body }) }
}

/**
 * Create a deferred promise with its resolve function
 *
 * @returns The gate promise and its resolve function / 闸门 Promise 与其 resolve 函数
 */
const createGate = (): { gate: Promise<void>; release: () => void } => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })

  return { gate, release }
}

describe('meilisearch lifecycle', () => {
  it('should not initialize the SDK when unmounted while it is loading', async () => {
    const { gate, release } = createGate()
    const docsearchMock = vi.fn<() => DestroySearch>(() =>
      vi.fn<DestroySearch>(),
    )

    const { client, wrapper } = await createSearchClient(docsearchMock, gate)

    // The SDK is still loading, so nothing has been created yet
    expect(docsearchMock).not.toHaveBeenCalled()

    wrapper.unmount()
    release()
    await flushImport()

    // The import finished after unmount, and the guard discarded it
    expect(docsearchMock).not.toHaveBeenCalled()

    // Navigating after unmount must not initialize the SDK either
    await client.router.push('/zh/')
    await flushImport()

    expect(docsearchMock).not.toHaveBeenCalled()
  })

  it('should retry initialization after a failure when the locale changes', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const destroyMock = vi.fn<DestroySearch>()
    const docsearchMock = vi.fn<() => DestroySearch>()

    docsearchMock.mockImplementationOnce(() => {
      throw new Error('failed to boot the SDK')
    })
    docsearchMock.mockReturnValue(destroyMock)

    const { client, wrapper } = await createSearchClient(docsearchMock)

    try {
      await vi.waitFor(() => {
        expect(docsearchMock).toHaveBeenCalledTimes(1)
      })

      expect(wrapper.find('#docsearch').attributes('style')).toContain(
        'display: none',
      )

      // A locale change must recover from the failed initialization instead of
      // staying broken
      await client.router.push('/zh/')
      await flushImport()

      expect(docsearchMock).toHaveBeenCalledTimes(2)
      expect(docsearchMock).toHaveBeenLastCalledWith(
        expect.objectContaining({
          searchParams: expect.objectContaining({
            filter: ['lang=zh-CN'],
          }),
        }),
      )
      expect(wrapper.find('#docsearch').attributes('style')).toContain(
        'display: block',
      )
    } finally {
      wrapper.unmount()
      consoleError.mockRestore()
    }

    // The recovered instance is destroyed on unmount
    expect(destroyMock).toHaveBeenCalledTimes(1)
  })

  it('should keep a single instance when the locale changes twice rapidly', async () => {
    const { gate, release } = createGate()
    const destroyMocks: DestroySearch[] = []
    const docsearchMock = vi.fn<() => DestroySearch>(() => {
      const destroy = vi.fn<DestroySearch>()

      destroyMocks.push(destroy)

      return destroy
    })

    const { client, wrapper } = await createSearchClient(docsearchMock, gate)

    // Both locale changes happen while the SDK is still loading
    await client.router.push('/zh/')
    await client.router.push('/fr/')
    await nextTick()

    expect(docsearchMock).not.toHaveBeenCalled()

    release()

    await vi.waitFor(() => {
      expect(docsearchMock).toHaveBeenCalledWith(expect.any(Object))
    })
    await flushImport()

    // Only the latest initialization creates an instance
    expect(docsearchMock).toHaveBeenCalledTimes(1)
    expect(destroyMocks).toHaveLength(1)

    wrapper.unmount()

    expect(destroyMocks[0]).toHaveBeenCalledTimes(1)
  })
})
