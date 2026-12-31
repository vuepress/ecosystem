// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { createTestClient, mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Ref, VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import { useSuggestions } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import type { SearchOptions } from '../src/client/helpers/index.js'
import {
  defineSearchConfig,
  injectSearchConfig,
} from '../src/client/helpers/index.js'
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

const mountProbe = (
  queries: Ref<string[]>,
  lang = 'en-US',
): Promise<VueWrapper> => {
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
    site: { locales: { '/': { lang } } },
  })
}

const cleanup = (wrapper: VueWrapper | undefined): void => {
  wrapper?.unmount()
  defineSearchConfig({})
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

  it('does not suggest for one or two characters in non-CJK languages', async () => {
    setSearchClientConfig(createConfig())

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['a']
      await flushPromises()
      queries.value = ['ab']
      await flushPromises()

      expect(suggestMock).not.toHaveBeenCalled()
      expect(wrapper.get('#suggestions').text()).toBe('[]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('suggests for single-character CJK queries', async () => {
    setSearchClientConfig(createConfig())

    suggestMock.mockResolvedValue(['开发'])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries, 'zh-CN')

    try {
      queries.value = ['开']
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(suggestMock.mock.calls[0]?.[0]).toBe('开')
      expect(wrapper.get('#suggestions').text()).toBe('["开发"]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('suggests for two-character CJK words', async () => {
    setSearchClientConfig(createConfig())

    suggestMock.mockResolvedValue(['开发', '开发者'])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries, 'zh-CN')

    try {
      queries.value = ['开发']
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(suggestMock.mock.calls[0]?.[0]).toBe('开发')
      expect(wrapper.get('#suggestions').text()).toBe('["开发","开发者"]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('refreshes the current suggestions when the page language changes', async () => {
    setSearchClientConfig(createConfig())

    suggestMock.mockResolvedValue(['ab-suggestion'])

    const queries = ref<string[]>(['ab'])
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
      page: { path: '/', lang: 'en-US' },
      rootComponent: createProbe(queries),
      routes: {
        '/same-locale/': {
          pageData: { path: '/same-locale/', lang: 'zh-CN' },
        },
      },
      site: { locales: { '/': { lang: 'en-US' } } },
    })
    const wrapper = await client.mount({ attachTo: container })

    try {
      expect([
        client.clientData.routeLocale.value,
        client.clientData.lang.value,
        queries.value,
      ]).toStrictEqual(['/', 'en-US', ['ab']])

      await flushPromises()

      expect(suggestMock).not.toHaveBeenCalled()
      expect(wrapper.get('#suggestions').text()).toBe('[]')

      await client.router.push('/same-locale/')
      await flushPromises()

      expect([
        client.clientData.routeLocale.value,
        client.clientData.lang.value,
        queries.value,
      ]).toStrictEqual(['/', 'zh-CN', ['ab']])
      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(suggestMock.mock.calls[0]?.[0]).toBe('ab')
      expect(wrapper.get('#suggestions').text()).toBe('["ab-suggestion"]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('refreshes the current suggestions when reactive options change', async () => {
    setSearchClientConfig(createConfig())

    const options = ref<SearchOptions>({ limit: 1 })

    defineSearchConfig(options)

    suggestMock
      .mockResolvedValueOnce(['abcdef'])
      .mockResolvedValueOnce(['abcghi'])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(suggestMock.mock.calls[0]?.[2]).toStrictEqual({ limit: 1 })
      expect(wrapper.get('#suggestions').text()).toBe('["abcdef"]')

      options.value = { limit: 2 }
      await nextTick()
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(2)
      expect(suggestMock.mock.calls[1]?.[0]).toBe('abc')
      expect(suggestMock.mock.calls[1]?.[2]).toStrictEqual({ limit: 2 })
      expect(wrapper.get('#suggestions').text()).toBe('["abcghi"]')
    } finally {
      cleanup(wrapper)
    }
  })

  it('refreshes the current suggestions when nested reactive options change', async () => {
    setSearchClientConfig(createConfig())

    const options = ref<SearchOptions>({ boost: { heading: 5 } })

    defineSearchConfig(options)

    suggestMock
      .mockResolvedValueOnce(['abcdef'])
      .mockResolvedValueOnce(['abcghi'])

    const queries = ref<string[]>([])
    const wrapper = await mountProbe(queries)

    try {
      queries.value = ['abc']
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(1)
      expect(suggestMock.mock.calls[0]?.[2]).toStrictEqual({
        boost: { heading: 5 },
      })
      expect(wrapper.get('#suggestions').text()).toBe('["abcdef"]')

      options.value.boost!.heading = 10
      await nextTick()
      await flushPromises()

      expect(suggestMock).toHaveBeenCalledTimes(2)
      expect(suggestMock.mock.calls[1]?.[0]).toBe('abc')
      expect(suggestMock.mock.calls[1]?.[2]).toStrictEqual({
        boost: { heading: 10 },
      })
      expect(wrapper.get('#suggestions').text()).toBe('["abcghi"]')
    } finally {
      cleanup(wrapper)
    }
  })
})
