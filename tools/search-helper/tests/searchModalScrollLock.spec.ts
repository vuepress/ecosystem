// @vitest-environment happy-dom
import { createTestClient, mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchModal from '../src/client/components/SearchModal.js'
import { useActiveState } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()
  const pending = (): Promise<never> => new Promise(() => {})
  const getSearchWorker = vi.fn<() => SharedSearchWorker>()

  // the worker cannot be created in a DOM environment, and the scroll lock does not need a search result
  getSearchWorker.mockReturnValue({
    all: pending,
    search: pending,
    suggest: pending,
  })

  return { ...actual, getSearchWorker }
})

const createConfig = (): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 5,
    resultHistoryCount: 5,
    hotKeys: [],
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
  },
  locales: {
    '/': {
      autocomplete: 'Autocomplete',
      cancel: 'Cancel',
      clear: 'Clear',
      emptyHistory: 'No history',
      emptyResult: 'No result',
      placeholder: 'Search',
      remove: 'Remove',
      searching: 'Searching',
    },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

// the scroll lock is applied to `document.body`, so the state of the body is
// the observable behavior of the modal
const isPageScrollLocked = (): boolean =>
  document.body.style.overflow === 'hidden'

const prepareModal = (): void => {
  setSearchClientConfig(createConfig())
  document.body.style.overflow = ''
  useActiveState()[1](false)
}

const mountSearchModal = async (): Promise<
  Awaited<ReturnType<typeof mountVuePress>>
> => {
  const container = document.createElement('div')

  document.body.append(container)

  return mountVuePress({
    attachTo: container,
    // the search options are injected by the client config in production
    clientConfigs: [
      defineClientConfig({
        enhance: ({ app }) => {
          injectSearchConfig(app)
        },
      }),
    ],
    page: { path: '/' },
    rootComponent: () => h(SearchModal),
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

const mountSearchModalWithRouter = async (): Promise<{
  client: Awaited<ReturnType<typeof createTestClient>>
  wrapper: Awaited<ReturnType<typeof mountVuePress>>
}> => {
  const container = document.createElement('div')

  document.body.append(container)

  const client = await createTestClient({
    clientConfigs: [
      defineClientConfig({
        enhance: ({ app }) => {
          injectSearchConfig(app)
        },
      }),
    ],
    page: { path: '/' },
    rootComponent: () => h(SearchModal),
    routes: {
      '/next': {
        component: { render: () => null },
      },
    },
    site: { locales: { '/': { lang: 'en-US' } } },
  })
  const wrapper = await client.mount({ attachTo: container })

  return { client, wrapper }
}

const setModalActive = async (value: boolean): Promise<void> => {
  const [, toggleActive] = useActiveState()

  toggleActive(value)

  // the modal reacts to the state in a `post` watcher
  await nextTick()
  await nextTick()
}

describe('search modal scroll lock', () => {
  it('should lock the page scroll while the modal is open', async () => {
    prepareModal()

    const wrapper = await mountSearchModal()

    expect(isPageScrollLocked()).toBe(false)

    await setModalActive(true)

    expect(isPageScrollLocked()).toBe(true)

    await setModalActive(false)

    expect(isPageScrollLocked()).toBe(false)

    wrapper.unmount()
  })

  it('should release the page scroll when the modal is unmounted while open', async () => {
    prepareModal()

    const wrapper = await mountSearchModal()

    await setModalActive(true)

    expect(isPageScrollLocked()).toBe(true)

    wrapper.unmount()
    await nextTick()

    expect(isPageScrollLocked()).toBe(false)
  })

  it('should close the modal and unlock the page when the route changes', async () => {
    prepareModal()

    const { client, wrapper } = await mountSearchModalWithRouter()

    try {
      await setModalActive(true)

      expect(wrapper.find('.vp-search-modal').exists()).toBe(true)
      expect(isPageScrollLocked()).toBe(true)

      await client.router.push('/next')
      await nextTick()
      await nextTick()

      expect(wrapper.find('.vp-search-modal').exists()).toBe(false)
      expect(isPageScrollLocked()).toBe(false)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      useActiveState()[1](false)
    }
  })

  it('should close the modal and unlock the page when navigating back', async () => {
    prepareModal()

    const { client, wrapper } = await mountSearchModalWithRouter()

    try {
      await client.router.push('/next')
      await nextTick()
      await setModalActive(true)

      expect(wrapper.find('.vp-search-modal').exists()).toBe(true)
      expect(isPageScrollLocked()).toBe(true)

      client.router.back()

      await vi.waitFor(() => {
        expect(client.router.currentRoute.value.path).toBe('/')
      })
      await nextTick()
      await nextTick()

      expect(wrapper.find('.vp-search-modal').exists()).toBe(false)
      expect(isPageScrollLocked()).toBe(false)
    } finally {
      wrapper.unmount()
      document.body.innerHTML = ''
      useActiveState()[1](false)
    }
  })
})
