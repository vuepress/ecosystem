// @vitest-environment happy-dom
// oxlint-disable vitest/max-expects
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
import type { SearchResult as SearchResultItem } from '../src/shared/index.js'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
}

const createDeferred = <T>(): Deferred<T> => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((_resolve) => {
    resolve = _resolve
  })

  return { promise, resolve }
}

const { searchMock, suggestMock } = vi.hoisted(() => ({
  searchMock: vi.fn<SharedSearchWorker['search']>(),
  suggestMock: vi.fn<SharedSearchWorker['suggest']>(),
}))

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getSearchWorker: vi.fn<() => SharedSearchWorker>(() => ({
      all: (): Promise<never> => new Promise(() => {}),
      search: searchMock,
      suggest: suggestMock,
    })),
  }
})

const createResult = (title: string): SearchResultItem => ({
  title,
  contents: [
    {
      type: 'title',
      id: 0,
      display: [{ text: title, highlights: [] }],
    },
  ],
})

const createConfig = (
  searchDelay: number,
  suggestDelay: number,
): SearchClientConfig => ({
  options: {
    searchDelay,
    suggestDelay,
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

const enableFakeTimers = (): void => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
}

const openModal = async (): Promise<VueWrapper> => {
  const wrapper = await mountModal()
  const [, toggleActive] = useActiveState()

  toggleActive(true)
  await nextTick()
  await nextTick()

  // The result panel is an async component; let its dynamic import resolve
  // with real timers before the request timers are faked
  vi.useRealTimers()
  await vi.waitFor(() =>
    expect(wrapper.find('#vp-search-results').exists()).toBe(true),
  )
  enableFakeTimers()

  return wrapper
}

const resetState = (): void => {
  searchMock.mockReset()
  suggestMock.mockReset()
  vi.useRealTimers()
  defineSearchConfig({})
  document.body.innerHTML = ''
}

const cleanup = (wrapper: VueWrapper): void => {
  wrapper.unmount()
  resetState()
}

describe('search modal timing', () => {
  it('waits searchDelay for results and suggestDelay for suggestions', async () => {
    enableFakeTimers()
    setSearchClientConfig(createConfig(100, 300))

    const searchDeferred = createDeferred<SearchResultItem[]>()
    const suggestDeferred = createDeferred<string[]>()

    searchMock.mockReturnValue(searchDeferred.promise)
    suggestMock.mockReturnValue(suggestDeferred.promise)

    const wrapper = await openModal()

    try {
      await wrapper.get('#vp-search-input').setValue('abc')
      await vi.advanceTimersByTimeAsync(0)

      expect(searchMock).not.toHaveBeenCalled()
      expect(suggestMock).not.toHaveBeenCalled()

      await vi.advanceTimersByTimeAsync(99)

      expect(searchMock).not.toHaveBeenCalled()
      expect(wrapper.text()).not.toContain('Result Title')

      await vi.advanceTimersByTimeAsync(1)

      expect(searchMock).toHaveBeenCalledTimes(1)

      searchDeferred.resolve([createResult('Result Title')])
      await flushPromises()

      expect(wrapper.text()).toContain('Result Title')

      await vi.advanceTimersByTimeAsync(199)

      expect(suggestMock).not.toHaveBeenCalled()
      expect(wrapper.text()).not.toContain('abcd')

      await vi.advanceTimersByTimeAsync(1)

      expect(suggestMock).toHaveBeenCalledTimes(1)

      suggestDeferred.resolve(['abcd'])
      await flushPromises()

      expect(wrapper.text()).toContain('abcd')
    } finally {
      cleanup(wrapper)
    }
  })

  it('uses each delay independently when suggestDelay is shorter', async () => {
    enableFakeTimers()
    setSearchClientConfig(createConfig(300, 100))

    const searchDeferred = createDeferred<SearchResultItem[]>()
    const suggestDeferred = createDeferred<string[]>()

    searchMock.mockReturnValue(searchDeferred.promise)
    suggestMock.mockReturnValue(suggestDeferred.promise)

    const wrapper = await openModal()

    try {
      await wrapper.get('#vp-search-input').setValue('abc')
      await vi.advanceTimersByTimeAsync(100)

      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(searchMock).not.toHaveBeenCalled()

      suggestDeferred.resolve(['abcd'])
      await flushPromises()

      expect(wrapper.text()).toContain('abcd')

      await vi.advanceTimersByTimeAsync(199)

      expect(searchMock).not.toHaveBeenCalled()

      await vi.advanceTimersByTimeAsync(1)

      expect(searchMock).toHaveBeenCalledTimes(1)

      searchDeferred.resolve([createResult('Result Title')])
      await flushPromises()

      expect(wrapper.text()).toContain('Result Title')
    } finally {
      cleanup(wrapper)
    }
  })

  it('clears settled requests immediately and ignores late responses', async () => {
    enableFakeTimers()
    setSearchClientConfig(createConfig(100, 100))

    const searchDeferreds: Deferred<SearchResultItem[]>[] = []
    const suggestDeferreds: Deferred<string[]>[] = []

    searchMock.mockImplementation(() => {
      const deferred = createDeferred<SearchResultItem[]>()

      searchDeferreds.push(deferred)

      return deferred.promise
    })
    suggestMock.mockImplementation(() => {
      const deferred = createDeferred<string[]>()

      suggestDeferreds.push(deferred)

      return deferred.promise
    })

    const wrapper = await openModal()

    try {
      await wrapper.get('#vp-search-input').setValue('abc')
      await vi.advanceTimersByTimeAsync(100)

      searchDeferreds[0].resolve([createResult('Result Title')])
      suggestDeferreds[0].resolve(['abcd'])
      await flushPromises()

      expect(wrapper.text()).toContain('Result Title')
      expect(wrapper.text()).toContain('abcd')

      // Start a second request and clear the input while it is in flight
      await wrapper.get('#vp-search-input').setValue('abcd')
      await vi.advanceTimersByTimeAsync(100)

      expect(searchDeferreds).toHaveLength(2)
      expect(suggestDeferreds).toHaveLength(2)

      await wrapper.get('#vp-search-input').setValue('')
      await vi.advanceTimersByTimeAsync(0)

      expect(wrapper.text()).not.toContain('Result Title')
      expect(wrapper.text()).not.toContain('abcd')

      searchDeferreds[1].resolve([createResult('Late Result')])
      suggestDeferreds[1].resolve(['late'])
      await flushPromises()

      expect(wrapper.text()).not.toContain('Late Result')
      expect(wrapper.text()).not.toContain('late')
    } finally {
      cleanup(wrapper)
    }
  })

  it('cancels pending timers and worker requests after unmount', async () => {
    enableFakeTimers()
    setSearchClientConfig(createConfig(100, 300))

    searchMock.mockReturnValue(new Promise(() => {}))
    suggestMock.mockReturnValue(new Promise(() => {}))

    const wrapper = await openModal()

    try {
      await wrapper.get('#vp-search-input').setValue('abc')
      await vi.advanceTimersByTimeAsync(50)

      wrapper.unmount()
      await vi.advanceTimersByTimeAsync(1000)

      expect(searchMock).not.toHaveBeenCalled()
      expect(suggestMock).not.toHaveBeenCalled()
    } finally {
      resetState()
    }
  })
})
