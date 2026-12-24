import { describe, expect, it, vi } from 'vitest'
import { readonly } from 'vue'

import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import { createSearchWorker } from '../src/client/utils/createSearchWorker.js'
import type { SearchResult, WorkerSearchOptions } from '../src/shared/index.js'

type WorkerListener = (event: unknown) => void

interface MockWorkerMessage {
  id: number
  options?: WorkerSearchOptions
}

class MockWorker {
  static instance: MockWorker | null = null

  readonly listeners = new Map<string, Set<WorkerListener>>()
  readonly messages: MockWorkerMessage[] = []
  terminated = false

  constructor() {
    MockWorker.instance = this
  }

  addEventListener(type: string, listener: WorkerListener): void {
    const listeners = this.listeners.get(type) ?? new Set()

    listeners.add(listener)
    this.listeners.set(type, listeners)
  }

  postMessage(message: MockWorkerMessage): void {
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

const config: SearchClientConfig = {
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 5,
    resultHistoryCount: 5,
    hotKeys: [],
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
  },
  locales: {},
  store: {},
}

const results: SearchResult[] = [{ title: 'Page', contents: [] }]

const createMockWorker = (): {
  searchWorker: ReturnType<typeof createSearchWorker>
  worker: MockWorker
} => {
  MockWorker.instance = null
  vi.stubGlobal('Worker', MockWorker)
  setSearchClientConfig(config)

  const searchWorker = createSearchWorker()

  if (!MockWorker.instance) throw new Error('The worker has not been created')

  return { searchWorker, worker: MockWorker.instance }
}

const getLastMessage = (worker: MockWorker): MockWorkerMessage => {
  const message = worker.messages.at(-1)

  if (!message) throw new Error('No message has been posted')

  return message
}

const getMessage = (worker: MockWorker, index: number): MockWorkerMessage => {
  const message = worker.messages[index]

  if (!message) throw new Error(`No message has been posted at index ${index}`)

  return message
}

describe(createSearchWorker, () => {
  it('should reject every pending request when the worker fails', async () => {
    const { searchWorker, worker } = createMockWorker()
    const all = searchWorker.all('a')
    const search = searchWorker.search('b')
    const suggest = searchWorker.suggest('c')

    worker.dispatch('error', new Error('failed to load'))

    await expect(all).rejects.toThrow('Search Worker failed to load')
    await expect(search).rejects.toThrow('Search Worker failed to load')
    await expect(suggest).rejects.toThrow('Search Worker failed to load')
  })

  it('should reject later requests without posting them after a worker error', async () => {
    const { searchWorker, worker } = createMockWorker()

    worker.dispatch('error', new Error('failed to load'))

    await expect(searchWorker.search('a')).rejects.toThrow(
      'Search Worker failed to load',
    )
    expect(worker.messages).toHaveLength(0)
  })

  it('should keep rejecting superseded requests', async () => {
    const { searchWorker, worker } = createMockWorker()
    const first = searchWorker.search('first')
    const second = searchWorker.search('second')

    await expect(first).rejects.toThrow(
      'Canceled because of new search request.',
    )

    worker.dispatch('message', {
      data: ['search', getLastMessage(worker).id, results],
    })

    await expect(second).resolves.toStrictEqual(results)
  })

  it('should give requests made in the same millisecond unique ids', async () => {
    const { searchWorker, worker } = createMockWorker()
    const now = vi.spyOn(Date, 'now').mockReturnValue(0)

    try {
      const first = searchWorker.search('first')
      const second = searchWorker.search('second')

      await expect(first).rejects.toThrow(
        'Canceled because of new search request.',
      )

      const firstRequest = getMessage(worker, 0)
      const secondRequest = getMessage(worker, 1)
      const staleResults: SearchResult[] = [{ title: 'Stale', contents: [] }]
      const freshResults: SearchResult[] = [{ title: 'Fresh', contents: [] }]

      expect(secondRequest.id).not.toBe(firstRequest.id)

      // a response to the superseded request must not settle the new one
      let resolvedResults: SearchResult[] | null = null

      void second.then((value) => {
        resolvedResults = value
      })
      worker.dispatch('message', {
        data: ['search', firstRequest.id, staleResults],
      })
      await Promise.resolve()

      expect(resolvedResults).toBeNull()

      worker.dispatch('message', {
        data: ['search', secondRequest.id, freshResults],
      })

      await expect(second).resolves.toStrictEqual(freshResults)
    } finally {
      now.mockRestore()
    }
  })

  it('should allow later requests after a message cannot be deserialized', async () => {
    const { searchWorker, worker } = createMockWorker()
    const pending = searchWorker.suggest('a')

    worker.dispatch('messageerror', new Error('cannot deserialize'))

    await expect(pending).rejects.toThrow('Failed to deserialize')

    const next = searchWorker.suggest('b')

    worker.dispatch('message', {
      data: ['suggest', getLastMessage(worker).id, ['b']],
    })

    await expect(next).resolves.toStrictEqual(['b'])
  })

  it('should send search options as structured-cloneable plain data', async () => {
    const { searchWorker, worker } = createMockWorker()
    const normalize = (score: number): number => score
    const options = readonly({
      boost: { heading: 5, text: 1 },
      nested: { weights: [1, 2] },
      properties: ['heading', 'text'] as const,
      weights: { fuzzy: 0.2, normalize },
      querySplitter: (): Promise<string[]> => Promise.resolve(['vue']),
    })

    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      boost: { heading: 5, text: 1 },
      nested: { weights: [1, 2] },
      properties: ['heading', 'text'],
      weights: { fuzzy: 0.2 },
    })
    // The shared reactive options must not be modified while cloning them
    expect(options.weights.normalize).toBe(normalize)
    expect(options.properties).toStrictEqual(['heading', 'text'])

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should reject pending requests when terminated', async () => {
    const { searchWorker, worker } = createMockWorker()
    const search = searchWorker.search('a')

    searchWorker.terminate()

    await expect(search).rejects.toThrow('Worker has been terminated.')
    expect(worker.terminated).toBe(true)
    await expect(searchWorker.search('b')).rejects.toThrow(
      'Worker has been terminated.',
    )
  })
})
