// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchModal from '../src/client/components/SearchModal.js'
import type { Results } from '../src/client/composables/index.js'
import { useActiveState } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'
import type { SearchResult as SearchResultItem } from '../src/shared/index.js'

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()
  const pending = (): Promise<never> => new Promise(() => {})
  const getSearchWorker = vi.fn<() => SharedSearchWorker>()

  // the worker cannot be created in a DOM environment, and the accessibility test does not depend on the worker
  getSearchWorker.mockReturnValue({
    all: pending,
    search: pending,
    suggest: pending,
  })

  return { ...actual, getSearchWorker }
})

// the result list is mocked through the public composables entry; keep this
// path in sync if the composables module is reorganized
vi.mock(
  import('../src/client/composables/index.js'),
  async (importOriginal) => {
    const actual = await importOriginal()
    const { ref } = await import('vue')
    const results = ref<SearchResultItem[]>([
      {
        title: 'Test page',
        contents: [
          {
            type: 'title',
            id: 0,
            display: [{ text: 'Test page', highlights: [] }],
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
      defaultTitle: 'Untitled',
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
  store: { 0: '/page.html' },
})

let container: HTMLDivElement | undefined

const mountSearchModal = async (): Promise<VueWrapper> => {
  container = document.createElement('div')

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

// type a query so that the result list replaces the history list
const search = async (wrapper: VueWrapper, query: string): Promise<void> => {
  const input = wrapper.find<HTMLInputElement>('#vp-search-input')

  input.element.value = query
  input.element.dispatchEvent(new Event('input'))

  // the query is split after a debounce and the result component is loaded
  // lazily, so wait until the result list is rendered
  await vi.waitFor(() => {
    expect(wrapper.find('#vp-search-results [role="listbox"]').exists()).toBe(
      true,
    )
  })
  await flushPromises()
}

describe('search modal accessibility', () => {
  it('should label the result listbox with the search label', async () => {
    setSearchClientConfig(createConfig())
    useActiveState()[1](false)

    const wrapper = await mountSearchModal()

    useActiveState()[1](true)
    await nextTick()
    await nextTick()

    const label = wrapper.find('#vp-search-label')

    expect(label.exists()).toBe(true)

    await search(wrapper, 'vue')

    const listbox = wrapper.find('#vp-search-results [role="listbox"]')

    expect(listbox.exists()).toBe(true)

    const labelledBy = listbox.attributes('aria-labelledby')

    expect(labelledBy).toBe('vp-search-label')
    // the attribute must reference the rendered label, so assistive
    // technologies can announce the listbox
    expect(document.querySelector(`#${labelledBy}`)).toBe(label.element)
    expect(wrapper.html()).not.toContain('aria-labeledby')

    wrapper.unmount()
    container?.remove()
  })

  it('should expose the modal as a dialog labelled by the search label', async () => {
    setSearchClientConfig(createConfig())
    useActiveState()[1](false)

    const wrapper = await mountSearchModal()

    try {
      useActiveState()[1](true)
      await nextTick()
      await nextTick()
      await flushPromises()

      const dialog = wrapper.find('.vp-search-modal')

      expect(dialog.attributes('role')).toBe('dialog')
      expect(dialog.attributes('aria-modal')).toBe('true')
      expect(dialog.attributes('aria-labelledby')).toBe('vp-search-label')
      expect(dialog.attributes('tabindex')).toBe('-1')
      expect(wrapper.find('#vp-search-label').exists()).toBe(true)
    } finally {
      wrapper.unmount()
      container?.remove()
    }
  })

  it('should trap the keyboard focus inside the modal', async () => {
    setSearchClientConfig(createConfig())
    useActiveState()[1](false)

    const wrapper = await mountSearchModal()
    const outside = document.createElement('button')

    document.body.append(outside)

    try {
      useActiveState()[1](true)
      await nextTick()
      await nextTick()
      await flushPromises()

      const first = wrapper.find('#vp-search-input').element as HTMLElement
      const last = wrapper.find('.vp-search-close-button')
        .element as HTMLElement

      last.focus()

      const forward = new KeyboardEvent('keydown', {
        cancelable: true,
        key: 'Tab',
      })

      window.dispatchEvent(forward)

      expect(forward.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(first)

      first.focus()

      const backward = new KeyboardEvent('keydown', {
        cancelable: true,
        key: 'Tab',
        shiftKey: true,
      })

      window.dispatchEvent(backward)

      expect(backward.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(last)

      // A focus outside the dialog must be brought back instead of letting
      // Tab reach the page behind the modal
      outside.focus()

      const outsideTab = new KeyboardEvent('keydown', {
        cancelable: true,
        key: 'Tab',
      })

      window.dispatchEvent(outsideTab)

      expect(outsideTab.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(first)
    } finally {
      wrapper.unmount()
      outside.remove()
      container?.remove()
    }
  })
})
