// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import type { VNode } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchResult from '../src/client/components/SearchResult.js'
import {
  useQueryHistory,
  useResultHistory,
} from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SearchWorker } from '../src/client/utils/index.js'

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()
  const pending = (): Promise<never> => new Promise(() => {})
  const terminate = (): void => {}
  const createSearchWorker = vi.fn<() => SearchWorker>()

  // the worker cannot be created in a DOM environment, and the history
  // navigation never needs a result
  createSearchWorker.mockReturnValue({
    all: pending,
    search: pending,
    suggest: pending,
    terminate,
  })

  return { ...actual, createSearchWorker }
})

const createConfig = (
  queryHistoryCount: number,
  resultHistoryCount: number,
): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount,
    resultHistoryCount,
    hotKeys: [],
    worker: 'search.worker.js',
  },
  locales: {
    '/': {
      emptyHistory: 'No history',
      emptyResult: 'No result',
      remove: 'Remove',
      searching: 'Searching',
    },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

const mountSearchResult = async (queries: string[]): Promise<VueWrapper> => {
  const container = document.createElement('div')

  document.body.append(container)

  const host = (): VNode => h(SearchResult, { isFocusing: true, queries })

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
    rootComponent: host,
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

// press the given key and collect the arguments emitted by `updateQuery`
const pressKey = async (
  wrapper: VueWrapper,
  key: string,
): Promise<unknown[][]> => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }))
  await nextTick()

  return wrapper.findComponent(SearchResult).emitted('updateQuery') ?? []
}

const prepare = (
  queryHistoryCount: number,
  resultHistoryCount: number,
  queries: string[] = [],
): void => {
  // apply a client config and reset both stored histories
  setSearchClientConfig(createConfig(queryHistoryCount, resultHistoryCount))
  useQueryHistory().queryHistories.value = queries
  useResultHistory().resultHistories.value = []
}

describe('search result history keyboard', () => {
  it('should emit the activated entry of the query history', async () => {
    prepare(5, 0, ['alpha', 'beta'])

    const wrapper = await mountSearchResult([])

    // the first entry is activated already, so going up wraps to the last one
    await pressKey(wrapper, 'ArrowUp')

    await expect(pressKey(wrapper, 'Enter')).resolves.toStrictEqual([['beta']])
  })

  it('should clamp a stale index before activating the entry', async () => {
    prepare(5, 0, ['alpha', 'beta'])

    const wrapper = await mountSearchResult([])

    // the second entry is activated already
    await pressKey(wrapper, 'ArrowUp')

    // the list shrinks before the watcher of the composable is flushed
    useQueryHistory().queryHistories.value = ['alpha']

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await nextTick()

    expect(
      wrapper.findComponent(SearchResult).emitted('updateQuery'),
    ).toStrictEqual([['alpha']])
  })

  it('should not emit anything when every history is empty', async () => {
    prepare(5, 5)

    const wrapper = await mountSearchResult([])

    await pressKey(wrapper, 'ArrowUp')

    await expect(pressKey(wrapper, 'Enter')).resolves.toStrictEqual([])
  })

  it('should ignore the history while a query is rendered', async () => {
    prepare(5, 5, ['alpha'])

    const wrapper = await mountSearchResult(['zzz'])

    await pressKey(wrapper, 'ArrowUp')

    // the history is not rendered while a query is shown, so it stays inert
    await expect(pressKey(wrapper, 'Enter')).resolves.toStrictEqual([])
  })
})
