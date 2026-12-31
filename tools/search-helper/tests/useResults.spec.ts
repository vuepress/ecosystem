// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import { useResults } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import type { SearchOptions } from '../src/client/helpers/index.js'
import {
  defineSearchConfig,
  injectSearchConfig,
} from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'
import type { SearchResult } from '../src/shared/index.js'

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

const createProbe = (
  queries: Ref<string[]>,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'ResultsProbe',

    setup() {
      const { isSearching, results } = useResults(queries)

      return (): VNode =>
        h(
          'div',
          {
            'id': 'results',
            'data-searching': isSearching.value,
          },
          results.value.length
            ? results.value.map(({ title }) => title).join(',')
            : 'empty',
        )
    },
  })

const mountProbe = (queries: Ref<string[]>): Promise<VueWrapper> => {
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
    rootComponent: createProbe(queries),
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

const createResult = (title: string): SearchResult => ({
  title,
  contents: [],
})

const cleanup = (wrapper: VueWrapper | undefined): void => {
  wrapper?.unmount()
  defineSearchConfig({})
  searchMock.mockReset()
  vi.useRealTimers()
  document.body.innerHTML = ''
}

describe(useResults, () => {
  it('ignores a stale result response', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setSearchClientConfig(createConfig())

    const queries = ref<string[]>([])
    const first = createDeferred<SearchResult[]>()
    const second = createDeferred<SearchResult[]>()

    searchMock
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['first']
      await vi.advanceTimersByTimeAsync(150)

      expect(searchMock.mock.calls[0]?.[0]).toBe('first')

      queries.value = ['second']
      await vi.advanceTimersByTimeAsync(150)

      expect(searchMock.mock.calls[1]?.[0]).toBe('second')

      second.resolve([createResult('second')])
      await flushPromises()

      expect(wrapper.get('#results').text()).toBe('second')

      first.resolve([createResult('first')])
      await flushPromises()

      expect(wrapper.get('#results').text()).toBe('second')
    } finally {
      cleanup(wrapper)
    }
  })

  it('discards an in-flight response after the query is cleared', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setSearchClientConfig(createConfig())

    const queries = ref<string[]>([])
    const pending = createDeferred<SearchResult[]>()

    searchMock.mockReturnValueOnce(pending.promise)

    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['first']
      await vi.advanceTimersByTimeAsync(150)

      expect(searchMock.mock.calls[0]?.[0]).toBe('first')

      queries.value = []
      await flushPromises()

      pending.resolve([createResult('first')])
      await flushPromises()

      expect(wrapper.get('#results').text()).toBe('empty')
    } finally {
      cleanup(wrapper)
    }
  })

  it('refreshes the current results when reactive options change', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setSearchClientConfig(createConfig())

    const options = ref<SearchOptions>({ limit: 1 })

    defineSearchConfig(options)

    searchMock
      .mockResolvedValueOnce([createResult('first')])
      .mockResolvedValueOnce([createResult('second')])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await vi.advanceTimersByTimeAsync(150)
      await flushPromises()

      expect(searchMock).toHaveBeenCalledTimes(1)
      expect(searchMock.mock.calls[0]?.[0]).toBe('abc')
      expect(searchMock.mock.calls[0]?.[2]).toStrictEqual({ limit: 1 })
      expect(wrapper.get('#results').text()).toBe('first')

      options.value = { limit: 2 }
      await nextTick()
      await vi.advanceTimersByTimeAsync(150)
      await flushPromises()

      expect(searchMock).toHaveBeenCalledTimes(2)
      expect(searchMock.mock.calls[1]?.[0]).toBe('abc')
      expect(searchMock.mock.calls[1]?.[2]).toStrictEqual({ limit: 2 })
      expect(wrapper.get('#results').text()).toBe('second')
    } finally {
      cleanup(wrapper)
    }
  })

  it('refreshes the current results when nested reactive options change', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setSearchClientConfig(createConfig())

    const options = ref<SearchOptions>({ boost: { heading: 5 } })

    defineSearchConfig(options)

    searchMock
      .mockResolvedValueOnce([createResult('first')])
      .mockResolvedValueOnce([createResult('second')])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await vi.advanceTimersByTimeAsync(150)
      await flushPromises()

      expect(searchMock).toHaveBeenCalledTimes(1)
      expect(searchMock.mock.calls[0]?.[2]).toStrictEqual({
        boost: { heading: 5 },
      })
      expect(wrapper.get('#results').text()).toBe('first')

      options.value.boost!.heading = 10
      await nextTick()
      await vi.advanceTimersByTimeAsync(150)
      await flushPromises()

      expect(searchMock).toHaveBeenCalledTimes(2)
      expect(searchMock.mock.calls[1]?.[0]).toBe('abc')
      expect(searchMock.mock.calls[1]?.[2]).toStrictEqual({
        boost: { heading: 10 },
      })
      expect(wrapper.get('#results').text()).toBe('second')
    } finally {
      cleanup(wrapper)
    }
  })
})
