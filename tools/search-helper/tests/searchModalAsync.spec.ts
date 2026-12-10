// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchModal from '../src/client/components/SearchModal.js'
import { useActiveState } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import {
  defineSearchConfig,
  injectSearchConfig,
} from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'

const { searchMock } = vi.hoisted(() => ({
  searchMock: vi.fn<SharedSearchWorker['search']>(),
}))

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getSearchWorker: vi.fn<() => SharedSearchWorker>(() => ({
      all: (): Promise<never> => new Promise(() => {}),
      search: searchMock,
      suggest: (): Promise<string[]> => Promise.resolve([]),
    })),
  }
})

const createDeferred = <T>(): {
  promise: Promise<T>
  resolve: (value: T) => void
} => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((_resolve) => {
    resolve = _resolve
  })

  return { promise, resolve }
}

const createConfig = (): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 0,
    resultHistoryCount: 0,
    hotKeys: [],
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
  },
  locales: {
    '/': {
      autocomplete: 'Autocomplete',
      cancel: 'Cancel',
      clear: 'Clear',
      defaultTitle: 'Default title',
      emptyHistory: 'No history',
      emptyResult: 'No result',
      loading: 'Loading',
      navigate: 'Navigate',
      placeholder: 'Search',
      queryHistory: 'Query history',
      remove: 'Remove',
      resultHistory: 'Result history',
      search: 'Search',
      searching: 'Searching',
      select: 'Select',
    },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

const mountModal = async (): Promise<VueWrapper> => {
  const container = document.createElement('div')

  document.body.append(container)

  return mountVuePress({
    attachTo: container,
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

const cleanup = (wrapper: VueWrapper): void => {
  wrapper.unmount()
  searchMock.mockReset()
  vi.useRealTimers()
  defineSearchConfig({})
  document.body.innerHTML = ''
}

describe('search modal async query updates', () => {
  it('ignores a query splitter that resolves after the modal is closed', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setSearchClientConfig(createConfig())

    const split = createDeferred<string[]>()
    const querySplitter = vi.fn<
      (query: string, lang: string) => Promise<string[]>
    >(() => split.promise)

    defineSearchConfig({ querySplitter })

    const wrapper = await mountModal()

    try {
      const [, toggleActive] = useActiveState()

      toggleActive(true)
      await nextTick()
      await nextTick()

      await wrapper.get('#vp-search-input').setValue('a')
      await vi.advanceTimersByTimeAsync(0)

      expect(querySplitter).toHaveBeenCalledWith('a', 'en-US')
      expect(searchMock).not.toHaveBeenCalled()

      toggleActive(false)
      await nextTick()
      await nextTick()
      await vi.advanceTimersByTimeAsync(0)
      await flushPromises()

      // Resetting the input must cancel the pending debounced update instead of
      // scheduling another splitter call for the empty string.
      expect(querySplitter).toHaveBeenCalledTimes(1)

      split.resolve(['a'])
      await flushPromises()
      await vi.advanceTimersByTimeAsync(200)

      expect(searchMock).not.toHaveBeenCalled()
    } finally {
      cleanup(wrapper)
    }
  })

  it('cancels a pending split when the modal closes before the debounce fires', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    const config = createConfig()

    setSearchClientConfig({
      ...config,
      options: { ...config.options, suggestDelay: 100 },
    })

    const querySplitter = vi.fn<
      (query: string, lang: string) => Promise<string[]>
    >(() => Promise.resolve([]))

    defineSearchConfig({ querySplitter })

    const wrapper = await mountModal()

    try {
      const [, toggleActive] = useActiveState()

      toggleActive(true)
      await nextTick()
      await nextTick()

      await wrapper.get('#vp-search-input').setValue('a')

      toggleActive(false)
      await nextTick()
      await nextTick()
      await vi.advanceTimersByTimeAsync(200)
      await flushPromises()

      expect(querySplitter).not.toHaveBeenCalled()
      expect(searchMock).not.toHaveBeenCalled()
    } finally {
      cleanup(wrapper)
    }
  })
})
