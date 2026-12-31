// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { h, ref } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import {
  HeadingIcon,
  HeartIcon,
  HistoryIcon,
  SearchIcon,
  TitleIcon,
} from '../src/client/components/icons.js'
import { SearchLoading } from '../src/client/components/SearchLoading.js'
import SearchResult from '../src/client/components/SearchResult.js'
import type { Results } from '../src/client/composables/index.js'
import { useResults } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SearchResult as SearchResultItem } from '../src/shared/index.js'

const previousResult: SearchResultItem = {
  title: 'Previous page',
  contents: [
    {
      type: 'title',
      id: 0,
      display: [{ text: 'Previous page', highlights: [] }],
    },
  ],
}

vi.mock(
  import('../src/client/composables/index.js'),
  async (importOriginal) => {
    const actual = await importOriginal()
    const { ref: vueRef } = await import('vue')
    const results = vueRef<SearchResultItem[]>([])
    const isSearching = vueRef(false)

    return {
      ...actual,
      // the search state is controlled directly instead of through the worker
      useResults: (): Results => ({ isSearching, results }),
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
      emptyHistory: 'No history',
      emptyResult: 'No result',
      loading: 'Loading',
      remove: 'Remove',
      searching: 'Searching',
    },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

const mountSearchResult = async (queries: string[]): Promise<VueWrapper> => {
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
    rootComponent: () => h(SearchResult, { isFocusing: false, queries }),
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

const readStyle = (name: string): string =>
  readFileSync(
    path.resolve(import.meta.dirname, '../src/client/styles', name),
    'utf8',
  )

describe('search loading styles', () => {
  it('should mark the result wrapper as loading while a query is searching', async () => {
    setSearchClientConfig(createConfig())

    const { isSearching, results } = useResults(ref([]))

    results.value = [previousResult]
    isSearching.value = true

    const wrapper = await mountSearchResult(['vue'])
    const panel = wrapper.get('#vp-search-results')

    expect(panel.classes()).toContain('vp-search-result-wrapper')
    expect(panel.classes()).toContain('vp-search-loading')
    expect(panel.classes()).not.toContain('empty')
    expect(panel.text()).toContain('Searching')
    expect(panel.classes().every((name) => name.startsWith('vp-'))).toBe(true)

    wrapper.unmount()
  })

  it('should render search loading with prefixed classes and theme colors', () => {
    const wrapper = mount(SearchLoading, {
      props: { class: 'vp-search-result-wrapper', hint: 'Loading' },
    })

    expect(wrapper.classes()).toStrictEqual([
      'vp-search-result-wrapper',
      'vp-search-loading',
    ])

    const paths = wrapper.findAll('path')

    expect(paths).toHaveLength(2)

    for (const strokePath of paths) {
      expect(['currentColor', 'var(--vp-c-accent)']).toContain(
        strokePath.attributes('stroke'),
      )
    }
  })

  it('should give every search icon a prefixed class', () => {
    const icons = [
      [SearchIcon, 'search'],
      [HeadingIcon, 'heading'],
      [HeartIcon, 'heart'],
      [HistoryIcon, 'history'],
      [TitleIcon, 'title'],
    ] as const

    for (const [icon, name] of icons) {
      const wrapper = mount(icon)
      const classes = wrapper.classes()

      expect(classes).toContain('vp-search-icon')
      expect(classes).toContain(`vp-search-${name}-icon`)
      expect(classes.every((className) => className.startsWith('vp-'))).toBe(
        true,
      )
    }
  })

  it('should match the loading wrapper and search icon selectors in styles', () => {
    const modalStyle = readStyle('search-modal.scss')
    const boxStyle = readStyle('search-box.scss')

    expect(modalStyle).toContain('&.vp-search-loading')
    expect(modalStyle).not.toContain('&.loading')
    expect(modalStyle).toContain('.vp-search-icon')
    expect(modalStyle).not.toContain('.search-icon')
    expect(boxStyle).toContain('.vp-search-icon')
    expect(boxStyle).not.toContain('.search-icon')
  })
})
