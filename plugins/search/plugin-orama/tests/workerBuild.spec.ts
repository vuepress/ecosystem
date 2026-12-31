import { insertMultiple } from '@orama/orama'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createIndex, encodeIndex } from '../src/shared/index.js'
import type {
  IndexItem,
  SearchIndex,
  WorkerMessageData,
} from '../src/shared/index.js'

type DecodeData = (base64: string) => string
type DecodeIndex = (encoded: string) => SearchIndex

const state = vi.hoisted(() => ({
  decodeDataCalls: 0,
  decodeIndexCalls: 0,
  failDecode: false,
}))

// Count the data decompressions of the worker, which decodes the indexes
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@vuepress/helper/shared', async (importOriginal) => {
  const actual = await importOriginal<{ decodeData: DecodeData }>()

  return {
    ...actual,
    decodeData: (base64: string): string => {
      state.decodeDataCalls += 1
      return actual.decodeData(base64)
    },
  }
})

// Count the restored indexes and allow a decode failure to be injected
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('../src/shared/index.js', async (importOriginal) => {
  const actual = await importOriginal<{ decodeIndex: DecodeIndex }>()

  return {
    ...actual,
    decodeIndex: (encoded: string): SearchIndex => {
      state.decodeIndexCalls += 1

      if (state.failDecode) throw new Error('Failed to decode the search index')

      return actual.decodeIndex(encoded)
    },
  }
})

/**
 * Stub the globals of the generated production worker.
 *
 * @param indexes - Encoded index of each locale 各语言环境编码后的索引
 * @param posted - Collector of the messages posted by the worker 工作线程回传消息的收集器
 * @returns Dispatcher and handler state 事件分发器与处理函数状态
 */
const stubWorkerGlobals = (
  indexes: Record<string, string>,
  posted: unknown[],
): {
  dispatch: (data: WorkerMessageData) => void
  hasHandler: () => boolean
} => {
  let handler: ((event: { data: WorkerMessageData }) => void) | undefined

  vi.stubGlobal('__ORAMA_INDEX__', JSON.stringify(indexes))
  vi.stubGlobal('__ORAMA_SORT_STRATEGY__', 'max')
  vi.stubGlobal('self', {
    addEventListener: (
      _type: string,
      listener: (event: { data: WorkerMessageData }) => void,
    ): void => {
      handler = listener
    },
    postMessage: (message: unknown): void => {
      posted.push(message)
    },
  })

  return {
    dispatch: (data) => handler?.({ data }),
    hasHandler: () => handler !== undefined,
  }
}

const createEncodedIndex = async (
  docs: IndexItem[],
  language = 'en-US',
): Promise<string> => {
  const index = createIndex(language)

  await insertMultiple(index, docs)

  return encodeIndex(index)
}

describe('production search worker', () => {
  // oxlint-disable-next-line vitest/no-hooks
  beforeEach(() => {
    state.decodeDataCalls = 0
    state.decodeIndexCalls = 0
    state.failDecode = false
  })

  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('should decode every index once when the worker loads', async () => {
    const root = await createEncodedIndex([{ id: '0', heading: 'Hello world' }])
    const zh = await createEncodedIndex(
      [{ id: '0', heading: '中文内容' }],
      'zh-CN',
    )
    const posted: unknown[] = []
    const worker = stubWorkerGlobals({ '/': root, '/zh/': zh }, posted)

    await import('../src/worker/build.js')

    // Every index is decompressed and restored once, synchronously, while the
    // worker loads
    expect(state.decodeDataCalls).toBe(2)
    expect(state.decodeIndexCalls).toBe(2)
    expect(worker.hasHandler()).toBe(true)
  })

  it('should answer a request without decoding the indexes again', async () => {
    const root = await createEncodedIndex([{ id: '0', heading: 'Hello world' }])
    const posted: unknown[] = []
    const worker = stubWorkerGlobals({ '/': root }, posted)

    await import('../src/worker/build.js')

    state.decodeDataCalls = 0
    state.decodeIndexCalls = 0

    worker.dispatch({ id: 7, locale: '/', query: 'hello', type: 'search' })

    // Answering a request must not decode the indexes again
    expect(state.decodeDataCalls).toBe(0)
    expect(state.decodeIndexCalls).toBe(0)
    expect(posted).toStrictEqual([
      ['search', 7, [expect.objectContaining({ title: 'Hello world' })]],
    ])
  })

  it('should answer requests for the matching locale', async () => {
    const root = await createEncodedIndex([{ id: '0', heading: 'Hello world' }])
    const zh = await createEncodedIndex(
      [{ id: '0', heading: '中文内容' }],
      'zh-CN',
    )
    const posted: unknown[] = []
    const worker = stubWorkerGlobals({ '/': root, '/zh/': zh }, posted)

    await import('../src/worker/build.js')

    worker.dispatch({ id: 1, locale: '/zh/', query: '中文', type: 'search' })

    expect(posted).toStrictEqual([
      ['search', 1, [expect.objectContaining({ title: '中文内容' })]],
    ])
  })

  it('should throw while loading when an index cannot be decoded', async () => {
    const root = await createEncodedIndex([{ id: '0', heading: 'Hello world' }])
    const posted: unknown[] = []
    const worker = stubWorkerGlobals({ '/': root }, posted)

    state.failDecode = true

    await expect(import('../src/worker/build.js')).rejects.toThrow(
      'Failed to decode the search index',
    )

    // A worker that fails to start registers no message handler, so its
    // startup error is reported instead of leaving requests pending forever
    expect(worker.hasHandler()).toBe(false)
    expect(posted).toHaveLength(0)
  })
})
