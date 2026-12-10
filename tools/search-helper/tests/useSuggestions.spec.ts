// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Ref, VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import { useSuggestions } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'

const { suggestMock } = vi.hoisted(() => ({
  suggestMock: vi.fn<SharedSearchWorker['suggest']>(),
}))

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getSearchWorker: vi.fn<() => SharedSearchWorker>(() => ({
      all: (): Promise<never> => new Promise(() => {}),
      search: (): Promise<never> => new Promise(() => {}),
      suggest: suggestMock,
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
    suggestion: true,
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
    name: 'SuggestionsProbe',

    setup() {
      const { suggestions } = useSuggestions(queries)

      return (): VNode =>
        h('div', { id: 'suggestions' }, JSON.stringify(suggestions.value))
    },
  })

const mountProbe = async (queries: Ref<string[]>): Promise<VueWrapper> => {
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

const cleanup = (wrapper: VueWrapper | undefined): void => {
  wrapper?.unmount()
  suggestMock.mockReset()
  document.body.innerHTML = ''
}

describe(useSuggestions, () => {
  it('ignores a stale suggestion response', async () => {
    setSearchClientConfig(createConfig())

    const queries = ref<string[]>([])
    const first = createDeferred<string[]>()
    const second = createDeferred<string[]>()

    suggestMock
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await flushPromises()

      expect(suggestMock.mock.calls[0]?.[0]).toBe('abc')

      queries.value = ['abcd']
      await flushPromises()

      expect(suggestMock.mock.calls[1]?.[0]).toBe('abcd')

      second.resolve(['abcde'])
      await flushPromises()

      expect(wrapper.get('#suggestions').text()).toBe('["abcde"]')

      first.resolve(['abc'])
      await flushPromises()

      expect(wrapper.get('#suggestions').text()).toBe('["abcde"]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('discards an in-flight response after the query becomes too short', async () => {
    setSearchClientConfig(createConfig())

    const queries = ref<string[]>([])
    const pending = createDeferred<string[]>()

    suggestMock.mockReturnValueOnce(pending.promise)

    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await flushPromises()

      expect(suggestMock.mock.calls[0]?.[0]).toBe('abc')

      queries.value = ['ab']
      await flushPromises()

      pending.resolve(['abc'])
      await flushPromises()

      expect(wrapper.get('#suggestions').text()).toBe('[]')
    } finally {
      cleanup(wrapper)
    }
  })
})
