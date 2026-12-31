// @vitest-environment happy-dom
// oxlint-disable vitest/max-expects
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchResult from '../src/client/components/SearchResult.js'
import type {
  ResultHistoryItem,
  Results,
} from '../src/client/composables/index.js'
import {
  useQueryHistory,
  useResultHistory,
} from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'
import type { SearchResult as SearchResultItem } from '../src/shared/index.js'

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()
  const pending = (): Promise<never> => new Promise(() => {})
  const getSearchWorker = vi.fn<() => SharedSearchWorker>()

  // the worker cannot be created in a DOM environment, and these cases use a
  // fixed result list instead
  getSearchWorker.mockReturnValue({
    all: pending,
    search: pending,
    suggest: pending,
  })

  return { ...actual, getSearchWorker }
})

vi.mock(
  import('../src/client/composables/index.js'),
  async (importOriginal) => {
    const actual = await importOriginal()
    const { ref } = await import('vue')
    const results = ref<SearchResultItem[]>([
      {
        title: 'First page',
        contents: [
          {
            type: 'title',
            id: 0,
            display: [{ text: 'First page', highlights: [] }],
          },
        ],
      },
      {
        title: 'Second page',
        contents: [
          {
            type: 'text',
            id: 0,
            header: 'Second heading',
            display: [{ text: 'Second page', highlights: [0, 6] }],
          },
        ],
      },
    ])

    return {
      ...actual,
      // the result list is rendered independently from the worker
      useResults: (): Results => ({ isSearching: ref(false), results }),
    }
  },
)

const scrollIntoView = vi.fn<() => void>()

// oxlint-disable-next-line vitest/require-hook -- the stub is installed once for all the cases
Object.defineProperty(Element.prototype, 'scrollIntoView', {
  configurable: true,
  value: scrollIntoView,
  writable: true,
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
    workerIdleTimeout: 60_000,
  },
  locales: {
    '/': {
      defaultTitle: 'Untitled',
      emptyHistory: 'No history',
      emptyResult: 'No result',
      remove: 'Remove',
      searching: 'Searching',
    },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

const createResultHistoryItem = (label: string): ResultHistoryItem => ({
  link: '/page.html',
  header: `${label} header`,
  display: [{ text: `${label} content`, highlights: [] }],
})

const mountSearchResult = async (
  queries: string[] = [],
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
    rootComponent: () => h(SearchResult, { isFocusing: true, queries }),
    routes: {
      '/page.html': {
        component: { render: () => null },
      },
    },
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

const prepare = (
  queryHistoryCount: number,
  resultHistoryCount: number,
  queryHistories: string[] = [],
  resultHistories: ResultHistoryItem[] = [],
): void => {
  setSearchClientConfig(createConfig(queryHistoryCount, resultHistoryCount))
  useQueryHistory().queryHistories.value = queryHistories
  useResultHistory().resultHistories.value = resultHistories
}

const cleanup = (wrapper: VueWrapper): void => {
  wrapper.unmount()
  document.body.innerHTML = ''
  scrollIntoView.mockClear()
}

const pressKey = async (key: string): Promise<KeyboardEvent> => {
  const event = new KeyboardEvent('keydown', { cancelable: true, key })

  window.dispatchEvent(event)
  await nextTick()
  await flushPromises()

  return event
}

describe('search result accessibility', () => {
  it('should label each result group by its title without putting aria-selected on the group', async () => {
    prepare(0, 0)

    const wrapper = await mountSearchResult(['vue'])

    try {
      const groups = wrapper.findAll('#vp-search-results [role="group"]')

      expect(groups).toHaveLength(2)

      const titleIds = groups.map((group) => {
        expect(group.attributes('aria-selected')).toBeUndefined()

        const title = group.find('.vp-search-record-title')
        const titleId = title.attributes('id')

        expect(titleId).toBeTruthy()
        expect(group.attributes('aria-labelledby')).toBe(titleId)
        expect(document.querySelector(`[id="${titleId}"]`)?.textContent).toBe(
          title.text(),
        )
        // the selectable option keeps its aria-selected state
        expect(
          group.find('[role="option"]').attributes('aria-selected'),
        ).toBeDefined()

        return titleId!
      })

      expect(new Set(titleIds).size).toBe(titleIds.length)
    } finally {
      cleanup(wrapper)
    }
  })

  it('should render the result history remove button as a sibling of the link', async () => {
    prepare(0, 5, [], [createResultHistoryItem('History')])

    const wrapper = await mountSearchResult()

    try {
      const item = wrapper.find(
        '.vp-search-record-contents .vp-search-record-matches',
      )
      const link = item.find('a')
      const removeButton = item.find('button.vp-search-remove-icon')

      expect(link.exists()).toBe(true)
      expect(removeButton.exists()).toBe(true)
      expect(removeButton.attributes('type')).toBe('button')
      expect(link.find('button').exists()).toBe(false)
      expect(link.element.parentElement).toBe(item.element)
      expect(removeButton.element.parentElement).toBe(item.element)

      const history = useResultHistory().resultHistories

      expect(history.value).toHaveLength(1)

      await removeButton.trigger('click')

      expect(history.value).toHaveLength(0)
      expect(
        wrapper
          .find('.vp-search-record-contents .vp-search-record-matches')
          .exists(),
      ).toBe(false)
    } finally {
      cleanup(wrapper)
    }
  })

  it('should prevent default on arrow keys in the history list and scroll the active item into view', async () => {
    prepare(
      5,
      5,
      ['alpha', 'beta'],
      [createResultHistoryItem('First'), createResultHistoryItem('Second')],
    )

    const wrapper = await mountSearchResult()

    try {
      const downToBeta = await pressKey('ArrowDown')

      expect(downToBeta.defaultPrevented).toBe(true)

      const betaItem = wrapper.find(
        '.vp-search-record-contents .vp-search-record-matches.active',
      )

      expect(betaItem.text()).toContain('beta')
      expect(scrollIntoView).toHaveBeenCalledWith(false)
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(betaItem.element)

      const downToResult = await pressKey('ArrowDown')

      expect(downToResult.defaultPrevented).toBe(true)

      const resultItem = wrapper.find(
        '.vp-search-record-contents .vp-search-record-matches.active',
      )

      expect(resultItem.text()).toContain('First header')
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(resultItem.element)

      const upToBeta = await pressKey('ArrowUp')

      expect(upToBeta.defaultPrevented).toBe(true)
      expect(
        wrapper
          .find('.vp-search-record-contents .vp-search-record-matches.active')
          .text(),
      ).toContain('beta')
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(betaItem.element)
    } finally {
      cleanup(wrapper)
    }
  })

  it('should prevent default on arrow keys in the result list', async () => {
    prepare(0, 0)

    const wrapper = await mountSearchResult(['vue'])

    try {
      const down = await pressKey('ArrowDown')

      expect(down.defaultPrevented).toBe(true)
      expect(
        wrapper
          .find('#vp-search-results .vp-search-record-matches.active')
          .text(),
      ).toContain('Second page')

      const up = await pressKey('ArrowUp')

      expect(up.defaultPrevented).toBe(true)
      expect(
        wrapper
          .find('#vp-search-results .vp-search-record-matches.active')
          .text(),
      ).toContain('First page')
    } finally {
      cleanup(wrapper)
    }
  })
})
