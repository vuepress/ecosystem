import { describe, expect, it, vi } from 'vitest'
import { reactive, readonly } from 'vue'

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
      tagged: {
        [Symbol.toStringTag]: 'Custom',
        nested: reactive({ count: 1 }),
      },
      weights: { fuzzy: 0.2, normalize },
      querySplitter: (): Promise<string[]> => Promise.resolve(['vue']),
    })

    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      boost: { heading: 5, text: 1 },
      nested: { weights: [1, 2] },
      properties: ['heading', 'text'],
      tagged: { nested: { count: 1 } },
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

  it('should clone reactive entries of Map and Set options', async () => {
    const { searchWorker, worker } = createMockWorker()
    const options = readonly({
      engineMap: new Map<string, unknown>([
        ['reactive', reactive({ count: 1 })],
        ['readonly', readonly({ label: 'readonly' })],
        ['date', new Date('2026-01-02T03:04:05.000Z')],
        ['bytes', new Uint8Array([1, 2, 3])],
        ['callback', (): void => {}],
      ]),
      engineSet: new Set<unknown>([
        reactive({ enabled: true }),
        readonly({ tag: 'set' }),
        (): void => {},
      ]),
    })

    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      engineMap: new Map<string, unknown>([
        ['reactive', { count: 1 }],
        ['readonly', { label: 'readonly' }],
        ['date', new Date('2026-01-02T03:04:05.000Z')],
        ['bytes', new Uint8Array([1, 2, 3])],
      ]),
      engineSet: new Set<unknown>([{ enabled: true }, { tag: 'set' }]),
    })
    // The shared reactive options must not be modified while cloning them
    expect(options.engineMap.size).toBe(5)
    expect(options.engineSet.size).toBe(3)

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should clone reactive Map and Set option roots', async () => {
    const { searchWorker, worker } = createMockWorker()
    const reactiveMap = reactive(
      new Map<string, unknown>([
        ['nested', reactive({ n: 1 })],
        ['callback', (): void => {}],
      ]),
    )
    const search = searchWorker.search(
      'vue',
      '/',
      reactiveMap as unknown as WorkerSearchOptions,
    )
    const searchMessage = getLastMessage(worker)

    expect(searchMessage.options).toStrictEqual(
      new Map<string, unknown>([['nested', { n: 1 }]]),
    )
    expect(reactiveMap.size).toBe(2)

    worker.dispatch('message', {
      data: ['search', searchMessage.id, results],
    })

    await expect(search).resolves.toStrictEqual(results)

    const readonlySet = readonly(
      new Set<unknown>([reactive({ n: 2 }), (): void => {}]),
    )
    const suggest = searchWorker.suggest(
      'vue',
      '/',
      readonlySet as unknown as WorkerSearchOptions,
    )
    const suggestMessage = getLastMessage(worker)

    expect(suggestMessage.options).toStrictEqual(new Set<unknown>([{ n: 2 }]))
    expect(readonlySet.size).toBe(2)

    worker.dispatch('message', {
      data: ['suggest', suggestMessage.id, ['vuepress']],
    })

    await expect(suggest).resolves.toStrictEqual(['vuepress'])
  })

  it('should clone class instances with reactive and function properties', async () => {
    const noop = (): void => {}

    class EngineOptions {
      nested = reactive({ count: 1 })
      callback = noop
    }

    const { searchWorker, worker } = createMockWorker()
    const options = readonly({ engine: new EngineOptions() })
    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      engine: { nested: { count: 1 } },
    })

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should clone class instances with custom Symbol.toStringTag', async () => {
    const noop = (): void => {}

    class OwnTaggedOptions {
      [Symbol.toStringTag] = 'OwnTag'
      nested = reactive({ count: 1 })
      callback = noop
    }

    class PrototypeTaggedOptions {
      nested = reactive({ enabled: true })
      callback = noop
    }

    Object.defineProperty(
      PrototypeTaggedOptions.prototype,
      Symbol.toStringTag,
      { value: 'PrototypeTag' },
    )

    const { searchWorker, worker } = createMockWorker()
    const options = readonly({
      own: new OwnTaggedOptions(),
      prototype: new PrototypeTaggedOptions(),
    })
    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      own: { nested: { count: 1 } },
      prototype: { nested: { enabled: true } },
    })

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should clone Map subclasses with custom tags and sanitize entries', async () => {
    const noop = (): void => {}

    class CustomTaggedMap extends Map<string, unknown> {}

    Object.defineProperty(CustomTaggedMap.prototype, Symbol.toStringTag, {
      value: 'CustomMap',
    })

    const map = new CustomTaggedMap([
      ['reactive', reactive({ count: 1 })],
      ['callback', noop],
    ])
    const { searchWorker, worker } = createMockWorker()
    const pending = searchWorker.search('vue', '/', readonly({ map }))
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      map: new Map<string, unknown>([['reactive', { count: 1 }]]),
    })
    expect(map.size).toBe(2)

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should preserve entries of a Map tagged as Object', async () => {
    const map = new Map<string, unknown>([['plain', { ok: true }]])

    Object.defineProperty(map, Symbol.toStringTag, {
      value: 'Object',
      configurable: true,
    })

    const { searchWorker, worker } = createMockWorker()
    const pending = searchWorker.search('vue', '/', readonly({ map }))
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      map: new Map<string, unknown>([['plain', { ok: true }]]),
    })
    expect(map.size).toBe(1)

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should clone Set subclasses with custom tags and sanitize entries', async () => {
    const noop = (): void => {}

    class CustomTaggedSet extends Set<unknown> {}

    Object.defineProperty(CustomTaggedSet.prototype, Symbol.toStringTag, {
      value: 'CustomSet',
    })

    const set = new CustomTaggedSet([reactive({ id: 1 }), noop])
    const { searchWorker, worker } = createMockWorker()
    const pending = searchWorker.search('vue', '/', readonly({ set }))
    const message = getLastMessage(worker)

    expect(message.options).toStrictEqual({
      set: new Set<unknown>([{ id: 1 }]),
    })
    expect(set.size).toBe(2)

    worker.dispatch('message', {
      data: ['search', message.id, results],
    })

    await expect(pending).resolves.toStrictEqual(results)
  })

  it('should preserve cycles and shared references in container options', async () => {
    const shared = reactive({ label: 'shared' })
    const map = new Map<string, unknown>()
    const set = new Set<unknown>()

    map.set('shared', shared)
    map.set('self', map)
    set.add(shared)
    set.add(set)

    const options = reactive({ shared, map, set })
    const { searchWorker, worker } = createMockWorker()
    const pending = searchWorker.search('vue', '/', options)
    const message = getLastMessage(worker)
    const cloned = message.options as unknown as {
      shared: { label: string }
      map: Map<string, unknown>
      set: Set<unknown>
    }

    expect({
      shared: cloned.shared,
      sharedIsCloned: cloned.shared !== shared,
      mapSharesClone: cloned.map.get('shared') === cloned.shared,
      mapIsCyclic: cloned.map.get('self') === cloned.map,
      setSharesClone: cloned.set.has(cloned.shared),
      setIsCyclic: cloned.set.has(cloned.set),
      sourceShared: shared,
      sourceMapShared: map.get('shared') === shared,
      sourceMapIsCyclic: map.get('self') === map,
      sourceSetShared: set.has(shared),
      sourceSetIsCyclic: set.has(set),
    }).toStrictEqual({
      shared: { label: 'shared' },
      sharedIsCloned: true,
      mapSharesClone: true,
      mapIsCyclic: true,
      setSharesClone: true,
      setIsCyclic: true,
      sourceShared: { label: 'shared' },
      sourceMapShared: true,
      sourceMapIsCyclic: true,
      sourceSetShared: true,
      sourceSetIsCyclic: true,
    })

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
