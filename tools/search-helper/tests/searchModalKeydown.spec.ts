// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Ref } from 'vue'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchModal from '../src/client/components/SearchModal.js'
import type { ActiveState } from '../src/client/composables/index.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { injectSearchConfig } from '../src/client/helpers/index.js'
import type { SharedSearchWorker } from '../src/client/utils/index.js'

const { activeState } = vi.hoisted(() => ({
  activeState: {
    isActive: null as unknown as Ref<boolean>,
    toggleActive: vi.fn<(value?: boolean) => void>(),
  },
}))

vi.mock(import('../src/client/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getSearchWorker: vi.fn<() => SharedSearchWorker>(() => ({
      all: (): Promise<never> => new Promise(() => {}),
      search: (): Promise<never> => new Promise(() => {}),
      suggest: (): Promise<string[]> => Promise.resolve([]),
    })),
  }
})

vi.mock(
  import('../src/client/composables/index.js'),
  async (importOriginal) => {
    const actual = await importOriginal()
    const { ref } = await import('vue')
    const isActive: Ref<boolean> = ref(false)

    activeState.isActive = isActive
    activeState.toggleActive.mockImplementation((value?: boolean): void => {
      isActive.value = value ?? !isActive.value
    })

    return {
      ...actual,
      useActiveState: (): ActiveState => [isActive, activeState.toggleActive],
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
  activeState.isActive.value = false
  activeState.toggleActive.mockClear()
  document.body.innerHTML = ''
}

describe('search modal keyboard listener', () => {
  it('ignores keydown events while the modal is closed', async () => {
    setSearchClientConfig(createConfig())
    activeState.isActive.value = false
    activeState.toggleActive.mockClear()

    const wrapper = await mountModal()

    try {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

      expect(activeState.toggleActive).not.toHaveBeenCalled()
    } finally {
      cleanup(wrapper)
    }
  })

  it('closes the modal on escape while it is open', async () => {
    setSearchClientConfig(createConfig())
    activeState.isActive.value = true
    activeState.toggleActive.mockClear()

    const wrapper = await mountModal()

    try {
      await nextTick()
      await nextTick()

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

      expect(activeState.toggleActive).toHaveBeenCalledWith(false)
    } finally {
      cleanup(wrapper)
    }
  })
})
