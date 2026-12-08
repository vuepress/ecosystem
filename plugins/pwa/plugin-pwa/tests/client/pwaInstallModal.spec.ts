// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { createTestClient, mountVuePress } from '@vuepress/test-utils/client'
import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import { PwaInstallModal } from '../../src/client/components/PwaInstallModal.js'
import type { PwaPluginLocaleConfig } from '../../src/client/types.js'
import type {
  AppManifest,
  PwaPluginLocaleData,
} from '../../src/shared/index.js'

// oxlint-disable vitest/no-hooks -- the storage and the fetch stub of each test are cleaned up after it

const locale: PwaPluginLocaleData = {
  cancel: 'Cancel',
  close: 'Close',
  desc: 'Description',
  explain: 'Explanation',
  feature: 'Features',
  gotIt: 'Got it!',
  hint: 'New content found',
  install: 'Install',
  iOSInstall: 'Install on iOS',
  nextImage: 'Next image',
  prevImage: 'Previous image',
  update: 'New content is ready',
}

const locales: PwaPluginLocaleConfig = { '/': locale }

const createProbe = (config: PwaPluginLocaleConfig): Component =>
  defineComponent({
    name: 'PwaInstallModalProbe',
    setup: () => (): VNode =>
      h(PwaInstallModal, { locales: config, show: true, useHint: true }),
  })

const stubManifestFetch = (
  manifest: AppManifest,
): Mock<typeof globalThis.fetch> => {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue({
    json: () => Promise.resolve(manifest),
  } as Response)

  vi.stubGlobal('fetch', fetch)

  return fetch
}

const mountModal = async (
  config: PwaPluginLocaleConfig = locales,
): Promise<VueWrapper> => mountVuePress({ rootComponent: createProbe(config) })

const mountedWrappers: VueWrapper[] = []

const track = (wrapper: VueWrapper): VueWrapper => {
  mountedWrappers.push(wrapper)

  return wrapper
}

describe('the manifest cache of the install modal', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    while (mountedWrappers.length > 0) mountedWrappers.pop()?.unmount()

    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('recovers from a corrupted cache entry', async () => {
    localStorage.setItem('manifest', '{"name":')

    const fetch = stubManifestFetch({ name: 'Recovered App' })
    const wrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Recovered App')
    expect(JSON.parse(localStorage.getItem('manifest')!)).toMatchObject({
      manifest: { name: 'Recovered App' },
    })

    // the corrupted entry has been replaced, so it can be reused
    wrapper.unmount()
    mountedWrappers.pop()

    const rerenderedWrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(rerenderedWrapper.text()).toContain('Recovered App')
  })

  it('clears a corrupted cache entry when the manifest cannot be fetched', async () => {
    localStorage.setItem('manifest', '{"name":')

    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValue(new Error('offline'))
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.stubGlobal('fetch', fetch)

    track(await mountModal())
    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('Error getting manifest'),
    )
    expect(localStorage.getItem('manifest')).toBeNull()
  })

  it('ignores a cache entry written in an old format', async () => {
    localStorage.setItem('manifest', JSON.stringify({ name: 'Stale App' }))

    const fetch = stubManifestFetch({ name: 'Fetched App' })
    const wrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Fetched App')
    expect(wrapper.text()).not.toContain('Stale App')
  })

  it('falls back to the network when the storage is unavailable', async () => {
    const storageError = (): never => {
      throw new Error('storage is disabled')
    }

    vi.stubGlobal('localStorage', {
      getItem: storageError,
      setItem: storageError,
    })

    const fetch = stubManifestFetch({ name: 'Network App' })
    const wrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Network App')
  })

  it('reuses a fresh cache entry', async () => {
    const fetch = stubManifestFetch({ name: 'Cached App' })
    const wrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Cached App')

    wrapper.unmount()
    mountedWrappers.pop()

    const rerenderedWrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(rerenderedWrapper.text()).toContain('Cached App')
  })

  it('refetches an expired cache entry', async () => {
    const fetch = stubManifestFetch({ name: 'Fresh App' })
    const wrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)

    wrapper.unmount()
    mountedWrappers.pop()

    const now = Date.now()

    vi.spyOn(Date, 'now').mockReturnValue(now + 25 * 60 * 60 * 1000)

    const expiredWrapper = track(await mountModal())

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(2)
    expect(expiredWrapper.text()).toContain('Fresh App')
  })
})

describe('the install modal locale', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    while (mountedWrappers.length > 0) mountedWrappers.pop()?.unmount()

    vi.unstubAllGlobals()
  })

  it('renders the acknowledgement button in the active locale', async () => {
    stubManifestFetch({ name: 'App' })

    const client = await createTestClient({
      rootComponent: createProbe({
        '/': { ...locale, gotIt: 'Got it!' },
        '/zh/': { ...locale, gotIt: '知道了' },
      }),
      route: '/',
      routes: {
        '/zh/': { pageData: { path: '/zh/', title: '首页' } },
      },
      site: {
        locales: {
          '/': { lang: 'en-US', title: 'Site' },
          '/zh/': { lang: 'zh-CN', title: '站点' },
        },
        title: 'Site',
      },
    })

    const wrapper = track(await client.mount())

    expect(wrapper.find('.vp-pwa-install-ios-text button').text()).toBe(
      'Got it!',
    )

    await client.router.push('/zh/')
    await flushPromises()

    expect(wrapper.find('.vp-pwa-install-ios-text button').text()).toBe(
      '知道了',
    )
  })
})
