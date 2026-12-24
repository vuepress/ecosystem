// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the fake timers and the shared worker are reset after each test
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import SearchModal from '../src/client/components/SearchModal.js'
import { useActiveState } from '../src/client/composables/index.js'
import type {
  SearchClientConfig,
  SearchClientOptions,
} from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import {
  defineSearchConfig,
  injectSearchConfig,
} from '../src/client/helpers/index.js'
import type { SearchOptions } from '../src/client/helpers/index.js'
import {
  cancelWorkerIdleTermination,
  getSearchWorker,
  scheduleWorkerIdleTermination,
  terminateSearchWorker,
} from '../src/client/utils/index.js'
import type { SearchResult, WorkerSearchOptions } from '../src/shared/index.js'

interface WorkerMessage {
  type: 'all' | 'search' | 'suggest'
  id: number
  query: string
  locale?: string
  options?: WorkerSearchOptions
}

class MockWorker {
  static instances: MockWorker[] = []

  readonly listeners = new Map<string, Set<(event: unknown) => void>>()
  readonly messages: WorkerMessage[] = []
  terminated = false

  constructor() {
    MockWorker.instances.push(this)
  }

  addEventListener(type: string, listener: (event: unknown) => void): void {
    const listeners = this.listeners.get(type) ?? new Set()

    listeners.add(listener)
    this.listeners.set(type, listeners)
  }

  postMessage(message: WorkerMessage): void {
    // A real worker clones every message with the structured clone algorithm,
    // which rejects Vue reactive and readonly proxies
    this.messages.push(structuredClone(message))
  }

  terminate(): void {
    this.terminated = true
  }

  dispatch(type: string, event: unknown): void {
    for (const listener of this.listeners.get(type) ?? []) listener(event)
  }
}

const createConfig = (
  options: Partial<SearchClientOptions> = {},
): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 5,
    resultHistoryCount: 5,
    hotKeys: [],
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
    ...options,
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
  store: {},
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

const setModalActive = async (value: boolean): Promise<void> => {
  const [, toggleActive] = useActiveState()

  toggleActive(value)

  // the modal reacts to the state in a `post` watcher
  await nextTick()
  await nextTick()
}

// the search index is downloaded and parsed by the worker, so opening the
// search must not create more than one
const countWorkers = (): number => MockWorker.instances.length

const firstWorker = (): MockWorker => {
  const [worker] = MockWorker.instances

  if (!worker) throw new Error('The worker has not been created yet.')

  return worker
}

// tests run without hooks on purpose: every one of them starts from a clean
// state, so that a failing test cannot affect the following one
const prepare = (config: SearchClientConfig = createConfig()): void => {
  terminateSearchWorker()
  cancelWorkerIdleTermination()
  MockWorker.instances = []
  vi.stubGlobal('Worker', MockWorker)
  setSearchClientConfig(config)
  useActiveState()[1](false)

  container?.remove()
  container = undefined
  document.body.style.overflow = ''
}

const cleanup = async (wrapper?: VueWrapper): Promise<void> => {
  wrapper?.unmount()
  terminateSearchWorker()
  // the composables report the requests failed by the termination
  await flushPromises()

  container?.remove()
  container = undefined
  document.body.style.overflow = ''
}

describe('shared search worker', () => {
  it('should not create a worker when the modal is mounted but closed', async () => {
    prepare()

    const wrapper = await mountSearchModal()

    await flushPromises()

    expect(countWorkers()).toBe(0)

    await cleanup(wrapper)
  })

  it('should create one worker when the modal opens', async () => {
    prepare()

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    // the result list is loaded lazily, so wait until every composable of the
    // modal is mounted
    await vi.waitFor(() => {
      expect(wrapper.find('#vp-search-results').exists()).toBe(true)
    })

    expect(countWorkers()).toBe(1)

    await cleanup(wrapper)
  })

  it('should reuse the same worker across open and close cycles', async () => {
    prepare()

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await vi.waitFor(() => {
      expect(wrapper.find('#vp-search-results').exists()).toBe(true)
    })

    const worker = firstWorker()

    await setModalActive(false)
    await setModalActive(true)
    await vi.waitFor(() => {
      expect(wrapper.find('#vp-search-results').exists()).toBe(true)
    })

    expect(countWorkers()).toBe(1)
    expect(firstWorker()).toBe(worker)
    // closing the modal only hides it, the shared worker must stay usable
    expect(worker.terminated).toBe(false)

    await cleanup(wrapper)
  })

  it('should answer suggestions and results with the same worker', async () => {
    prepare()

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    const worker = firstWorker()
    const input = wrapper.find<HTMLInputElement>('#vp-search-input')

    input.element.value = 'vue'
    input.element.dispatchEvent(new Event('input'))

    await vi.waitFor(() => {
      expect(worker.messages.some(({ type }) => type === 'suggest')).toBe(true)
    })
    // the results are debounced longer than the suggestions
    await vi.waitFor(() => {
      expect(worker.messages.some(({ type }) => type === 'search')).toBe(true)
    })

    expect(countWorkers()).toBe(1)

    // answer the requests, so that the cleanup does not cancel them
    for (const message of worker.messages)
      worker.dispatch('message', { data: [message.type, message.id, []] })

    await flushPromises()
    await cleanup(wrapper)
  })

  it('should send configured nested options as structured-cloneable data', async () => {
    prepare()

    const normalize = (score: number): number => score
    const filterSuggestions = (suggestions: string[]): string[] => suggestions
    const options = {
      boost: { heading: 5, text: 1 },
      nested: { array: [{ value: 'option' }] },
      locales: {
        '/': {
          properties: ['heading', 'customFields'],
          threshold: 0.5,
          weights: { fuzzy: 0.2, nested: { normalize, label: 'keep' } },
          suggestionsFilter: filterSuggestions,
          resultsFilter: (items: SearchResult[]): SearchResult[] => items,
        },
      },
    } satisfies SearchOptions

    let wrapper: VueWrapper | undefined

    try {
      defineSearchConfig(options)
      wrapper = await mountSearchModal()
      const modal = wrapper

      await setModalActive(true)
      await vi.waitFor(() => {
        expect(modal.find('#vp-search-results').exists()).toBe(true)
      })

      const worker = firstWorker()
      const input = modal.find<HTMLInputElement>('#vp-search-input')

      input.element.value = 'vue'
      input.element.dispatchEvent(new Event('input'))

      await vi.waitFor(() => {
        expect(worker.messages.map(({ type }) => type).sort()).toStrictEqual([
          'search',
          'suggest',
        ])
      })

      for (const message of worker.messages) {
        expect(message.options).toStrictEqual({
          boost: { heading: 5, text: 1 },
          nested: { array: [{ value: 'option' }] },
          properties: ['heading', 'customFields'],
          threshold: 0.5,
          weights: { fuzzy: 0.2, nested: { label: 'keep' } },
        })
      }

      // The shared reactive options must not be modified while cloning them
      expect(options.locales['/'].weights.nested.normalize).toBe(normalize)
      expect(options.locales['/'].suggestionsFilter).toBe(filterSuggestions)

      const responses: Record<WorkerMessage['type'], unknown> = {
        all: [],
        search: [{ title: 'VuePress', contents: [] }],
        suggest: ['vuepress', 'vue-router'],
      }

      for (const message of worker.messages) {
        worker.dispatch('message', {
          data: [message.type, message.id, responses[message.type]],
        })
      }

      await flushPromises()

      await vi.waitFor(() => {
        expect(modal.text()).toContain('vuepress')
        expect(modal.text()).toContain('VuePress')
      })
    } finally {
      defineSearchConfig({})
      await cleanup(wrapper)
    }
  })

  it('should return the same instance until it is terminated', () => {
    prepare()

    const worker = getSearchWorker()

    expect(getSearchWorker()).toBe(worker)
    expect(countWorkers()).toBe(1)
    expect(firstWorker().terminated).toBe(false)

    terminateSearchWorker()

    expect(firstWorker().terminated).toBe(true)

    const nextWorker = getSearchWorker()

    expect(nextWorker).not.toBe(worker)
    expect(countWorkers()).toBe(2)
  })

  it('should replace the worker after it crashes', async () => {
    prepare()

    const worker = getSearchWorker()
    const search = worker.search('vue')

    firstWorker().dispatch('error', new Error('failed to load'))

    await expect(search).rejects.toThrow('Search Worker failed to load')

    const nextWorker = getSearchWorker()

    expect(nextWorker).not.toBe(worker)
    expect(countWorkers()).toBe(2)
  })
})

describe('shared search worker idle timeout', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    terminateSearchWorker()
    cancelWorkerIdleTermination()
    vi.useRealTimers()
    MockWorker.instances = []
    container?.remove()
    container = undefined
    document.body.style.overflow = ''
  })

  it('should terminate the worker immediately when the idle timeout is 0', () => {
    prepare()

    const worker = getSearchWorker()

    scheduleWorkerIdleTermination(0)

    expect(firstWorker().terminated).toBe(true)

    // the next search creates a fresh worker
    expect(getSearchWorker()).not.toBe(worker)
    expect(countWorkers()).toBe(2)
  })

  it('should terminate the worker after the idle timeout', () => {
    prepare()

    getSearchWorker()

    scheduleWorkerIdleTermination(1000)

    vi.advanceTimersByTime(999)

    expect(firstWorker().terminated).toBe(false)

    vi.advanceTimersByTime(1)

    expect(firstWorker().terminated).toBe(true)
  })

  it('should cancel a pending idle termination', () => {
    prepare()

    const worker = getSearchWorker()

    scheduleWorkerIdleTermination(1000)
    cancelWorkerIdleTermination()
    vi.advanceTimersByTime(5000)

    expect(firstWorker().terminated).toBe(false)
    expect(getSearchWorker()).toBe(worker)
  })

  it('should never terminate the worker when the idle timeout is Infinity', () => {
    prepare()

    const worker = getSearchWorker()

    scheduleWorkerIdleTermination(Number.POSITIVE_INFINITY)
    vi.advanceTimersByTime(10 ** 9)

    expect(firstWorker().terminated).toBe(false)
    expect(getSearchWorker()).toBe(worker)
  })

  it('should never terminate the worker when the idle timeout is encoded as Infinity', () => {
    prepare()

    const worker = getSearchWorker()

    // `Infinity` can not pass through the plugin defines, so the node side
    // encodes it as the largest safe integer
    scheduleWorkerIdleTermination(Number.MAX_SAFE_INTEGER)
    vi.advanceTimersByTime(10 ** 9)

    expect(firstWorker().terminated).toBe(false)
    expect(getSearchWorker()).toBe(worker)
  })

  it('should fall back to the default idle timeout when the option is not set', () => {
    prepare(createConfig({ workerIdleTimeout: undefined }))

    getSearchWorker()
    scheduleWorkerIdleTermination()

    vi.advanceTimersByTime(59_999)

    expect(firstWorker().terminated).toBe(false)

    vi.advanceTimersByTime(1)

    expect(firstWorker().terminated).toBe(true)
  })

  it('should terminate the worker after the configured idle timeout when the modal closes', async () => {
    prepare(createConfig({ workerIdleTimeout: 1000 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    expect(countWorkers()).toBe(1)

    await setModalActive(false)

    vi.advanceTimersByTime(1000)

    expect(firstWorker().terminated).toBe(true)

    await cleanup(wrapper)
  })

  it('should destroy the worker as soon as the modal closes when the idle timeout is 0', async () => {
    prepare(createConfig({ workerIdleTimeout: 0 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    await setModalActive(false)

    expect(firstWorker().terminated).toBe(true)

    await cleanup(wrapper)
  })

  it('should not recreate the worker when the modal closes with a pending results search', async () => {
    prepare(createConfig({ workerIdleTimeout: 0 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    const input = wrapper.find<HTMLInputElement>('#vp-search-input')

    input.element.value = 'vue'
    input.element.dispatchEvent(new Event('input'))

    // resolve the debounced input, so that the debounced results search is
    // scheduled but has not been sent yet
    vi.advanceTimersByTime(1)
    await flushPromises()

    const worker = firstWorker()

    await setModalActive(false)

    expect(worker.terminated).toBe(true)

    // the pending results search must be canceled with the modal instead of
    // recreating the worker after it has been destroyed
    vi.advanceTimersByTime(200)
    await flushPromises()

    expect(countWorkers()).toBe(1)

    await cleanup(wrapper)
  })

  it('should cancel the idle termination when the modal is reopened', async () => {
    prepare(createConfig({ workerIdleTimeout: 1000 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    const worker = firstWorker()

    await setModalActive(false)
    vi.advanceTimersByTime(500)
    await setModalActive(true)

    vi.advanceTimersByTime(5000)

    expect(countWorkers()).toBe(1)
    expect(firstWorker()).toBe(worker)
    expect(firstWorker().terminated).toBe(false)

    await cleanup(wrapper)
  })

  it('should rebuild the worker on the next interaction after the idle termination', async () => {
    prepare(createConfig({ workerIdleTimeout: 1000 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    await setModalActive(false)
    vi.advanceTimersByTime(1000)

    expect(firstWorker().terminated).toBe(true)

    await setModalActive(true)
    await flushPromises()

    const [terminatedWorker, nextWorker] = MockWorker.instances

    expect(terminatedWorker?.terminated).toBe(true)
    expect(nextWorker?.terminated).toBe(false)

    await cleanup(wrapper)
  })

  it('should terminate the worker after the idle timeout when the modal is unmounted', async () => {
    prepare(createConfig({ workerIdleTimeout: 1000 }))

    const wrapper = await mountSearchModal()

    await setModalActive(true)
    await flushPromises()

    wrapper.unmount()

    vi.advanceTimersByTime(1000)

    expect(firstWorker().terminated).toBe(true)

    await cleanup()
  })
})
