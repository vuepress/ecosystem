import { values } from '@vuepress/helper/client'
import { toRaw } from 'vue'

import type {
  QueryResult,
  SearchResult,
  WorkerSearchOptions,
} from '../../shared/index.js'
import { getSearchClientConfig } from '../define.js'

declare const __VUEPRESS_BASE__: string
declare const __VUEPRESS_DEV__: boolean

interface PromiseItem {
  id: number
  // oxlint-disable-next-line typescript/no-explicit-any
  resolve: (args: any) => void
  reject: (err: Error) => void
}

/**
 * Search worker
 *
 * Every request resolves with the response of the underlying worker. A pending
 * request is rejected when a newer request of the same type is sent, when the
 * worker fails to load or crashes, or when the worker is terminated.
 *
 * 搜索工作线程
 *
 * 每个请求都会以底层工作线程的响应来 resolve。当同类型的新请求被发送、工作线程加载失败或崩溃、或工作线程被终止时，待处理的请求会被 reject。
 */
export interface SearchWorker {
  /**
   * Get both suggestions and results
   *
   * 同时获取建议和结果
   *
   * @param query - Search query / 搜索词
   * @param localePath - Locale path / 语言路径
   * @param options - Search options / 搜索选项
   * @returns Suggested queries and matched results / 建议的搜索词与匹配到的结果
   */
  all: (
    query: string,
    localePath?: string,
    options?: WorkerSearchOptions,
  ) => Promise<QueryResult>

  /**
   * Get suggestions
   *
   * 获取建议
   *
   * @param query - Search query / 搜索词
   * @param localePath - Locale path / 语言路径
   * @param options - Search options / 搜索选项
   * @returns Suggested queries / 建议的搜索词
   */
  suggest: (
    query: string,
    localePath?: string,
    options?: WorkerSearchOptions,
  ) => Promise<string[]>

  /**
   * Get search results
   *
   * 获取搜索结果
   *
   * @param query - Search query / 搜索词
   * @param localePath - Locale path / 语言路径
   * @param options - Search options / 搜索选项
   * @returns Matched results / 匹配到的结果
   */
  search: (
    query: string,
    localePath?: string,
    options?: WorkerSearchOptions,
  ) => Promise<SearchResult[]>

  /**
   * Terminate current worker
   *
   * 终止当前 worker
   */
  terminate: () => void
}

const ERR_MSG = 'Canceled because of new search request.'
const FAILED_MSG = 'Search Worker failed to load or crashed.'

const createWorker = (): Worker => {
  const { createDevWorker, options } = getSearchClientConfig()

  // In dev the plugin creates the worker with `new Worker(new URL(...))`,
  // so that the bundler can analyze it and resolve the worker imports
  return __VUEPRESS_DEV__ && createDevWorker
    ? createDevWorker()
    : new Worker(`${__VUEPRESS_BASE__}${options.worker}`)
}

const WORKER_TERMINATED_MESSAGE = 'Worker has been terminated.'

/**
 * Check whether a rejection is caused by the shared worker being terminated
 *
 * 判断 rejection 是否由共享工作线程被终止引起
 *
 * The shared worker is destroyed once the search modal has been closed for the
 * idle timeout, so its consumers must ignore the pending requests it rejects.
 *
 * 搜索弹窗关闭且空闲超时后共享工作线程会被销毁，因此其调用方需要忽略被它拒绝的待处理请求。
 *
 * @param error - Error to check / 待判断的错误
 * @returns Whether the error comes from the terminated worker / 错误是否来自被终止的工作线程
 */
export const isWorkerTerminatedError = (error: unknown): boolean =>
  error instanceof Error && error.message === WORKER_TERMINATED_MESSAGE

// Options are provided through a readonly ref, so their nested objects,
// arrays, Maps and Sets may be Vue reactive or readonly proxies. `postMessage`
// uses the structured clone algorithm, which can not clone proxies, functions
// or symbols: unwrap and copy each container through `clone`, dropping the
// values that can not be sent to the worker.
type CloneValue = (value: unknown) => unknown

const hasBrand = (check: () => unknown): boolean => {
  try {
    check()
    return true
  } catch {
    return false
  }
}

const isMap = (value: object): value is Map<unknown, unknown> =>
  hasBrand(() => Map.prototype.has.call(value as Map<unknown, unknown>, null))

const isSet = (value: object): value is Set<unknown> =>
  hasBrand(() => Set.prototype.has.call(value as Set<unknown>, null))

const isDate = (value: object): boolean =>
  hasBrand(() => Date.prototype.getTime.call(value as Date))

const isRegExp = (value: object): boolean =>
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(RegExp.prototype, 'source')?.get?.call(
      value,
    ),
  )

const isBlob = (value: object): boolean =>
  typeof Blob !== 'undefined' &&
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(Blob.prototype, 'size')?.get?.call(value),
  )

const isArrayBuffer = (value: object): boolean =>
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(
      ArrayBuffer.prototype,
      'byteLength',
    )?.get?.call(value),
  )

const isSharedArrayBuffer = (value: object): boolean =>
  typeof SharedArrayBuffer !== 'undefined' &&
  hasBrand(() =>
    Object.getOwnPropertyDescriptor(
      SharedArrayBuffer.prototype,
      'byteLength',
    )?.get?.call(value),
  )

// These built-ins are cloned by the structured clone algorithm from internal
// slots without reading nested values. Other objects, including class
// instances and Error, are copied by their enumerable own properties below
const isOpaqueBuiltin = (value: object): boolean =>
  ArrayBuffer.isView(value) ||
  isDate(value) ||
  isRegExp(value) ||
  isBlob(value) ||
  isArrayBuffer(value) ||
  isSharedArrayBuffer(value)

const cloneArray = (
  raw: unknown[],
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): unknown[] => {
  const copy: unknown[] = []

  seen.set(raw, copy)

  for (const item of raw) copy.push(clone(item))

  return copy
}

const cloneMap = (
  raw: Map<unknown, unknown>,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Map<unknown, unknown> => {
  const copy = new Map<unknown, unknown>()

  seen.set(raw, copy)

  for (const [key, item] of raw) {
    if (
      typeof key === 'function' ||
      typeof key === 'symbol' ||
      typeof item === 'function' ||
      typeof item === 'symbol'
    )
      continue

    copy.set(clone(key), clone(item))
  }

  return copy
}

const cloneSet = (
  raw: Set<unknown>,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Set<unknown> => {
  const copy = new Set<unknown>()

  seen.set(raw, copy)

  for (const item of raw) {
    if (typeof item === 'function' || typeof item === 'symbol') continue

    copy.add(clone(item))
  }

  return copy
}

const cloneObject = (
  raw: object,
  clone: CloneValue,
  seen: WeakMap<object, unknown>,
): Record<string, unknown> => {
  const copy: Record<string, unknown> = {}

  seen.set(raw, copy)

  for (const [key, item] of Object.entries(raw)) {
    if (typeof item === 'function' || typeof item === 'symbol') continue

    // Define the property directly so that a key named `__proto__` is copied
    // as own data instead of changing the prototype
    Object.defineProperty(copy, key, {
      value: clone(item),
      enumerable: true,
      configurable: true,
      writable: true,
    })
  }

  return copy
}

const cloneOptions = (
  value: unknown,
  seen = new WeakMap<object, unknown>(),
): unknown => {
  if (value == null || typeof value !== 'object') {
    return typeof value === 'function' || typeof value === 'symbol'
      ? undefined
      : value
  }

  const raw = toRaw(value)
  const cached = seen.get(raw)

  if (cached !== undefined) return cached

  const clone: CloneValue = (item) => cloneOptions(item, seen)

  if (Array.isArray(raw)) return cloneArray(raw, clone, seen)
  if (isMap(raw)) return cloneMap(raw, clone, seen)
  if (isSet(raw)) return cloneSet(raw, clone, seen)

  const prototype = Object.getPrototypeOf(raw) as object | null

  if (prototype === Object.prototype || prototype == null)
    return cloneObject(raw, clone, seen)

  if (isOpaqueBuiltin(raw)) return raw

  // Copy unknown objects, including class instances, from their enumerable
  // own properties so that tag spoofing can not bypass unwrapping
  return cloneObject(raw, clone, seen)
}

/**
 * Create a search worker
 *
 * 创建搜索工作线程
 *
 * @param onFailure - Called when the worker fails to load or crashes, such a
 *   worker never answers again and must not be reused /
 *   工作线程加载失败或崩溃时调用，此后的工作线程不再响应，且不可复用
 * @returns The search worker / 搜索工作线程
 */
export const createSearchWorker = (
  onFailure?: (error: Error) => void,
): SearchWorker => {
  const worker = createWorker()

  const states: Record<'all' | 'search' | 'suggest', PromiseItem | null> = {
    suggest: null,
    search: null,
    all: null,
  }

  let workerError: Error | null = null
  // `Date.now()` is not unique: two requests of the same type in the same
  // millisecond would share an id, so a stale response could resolve the newer
  // request. A monotonic counter guarantees a unique id per request.
  let requestId = 0

  // A worker that failed to load or crashed never answers, so the pending
  // requests must be rejected instead of staying pending forever
  const rejectPending = (error: Error): void => {
    values(states).forEach((item) => {
      item?.reject(error)
    })

    states.suggest = null
    states.search = null
    states.all = null
  }

  const request = <T>(
    type: 'all' | 'search' | 'suggest',
    query: string,
    locale?: string,
    searchOptions?: WorkerSearchOptions,
  ): Promise<T> => {
    if (workerError) return Promise.reject(workerError)

    return new Promise<T>((resolve, reject) => {
      states[type]?.reject(new Error(ERR_MSG))

      requestId += 1

      const id = requestId

      states[type] = { id, resolve, reject }

      try {
        worker.postMessage({
          type,
          id,
          query,
          locale,
          options: cloneOptions(searchOptions) as
            | WorkerSearchOptions
            | undefined,
          // oxlint-disable-next-line unicorn/require-post-message-target-origin
        })
      } catch (err) {
        states[type] = null
        reject(err instanceof Error ? err : new Error(String(err)))
      }
    })
  }

  worker.addEventListener(
    'message',
    ({
      data,
    }: MessageEvent<
      | ['all', number, QueryResult]
      | ['search', number, SearchResult[]]
      | ['suggest', number, string[]]
    >) => {
      const [type, timestamp, result] = data
      const state = states[type]

      if (state?.id === timestamp) state.resolve(result)
    },
  )

  worker.addEventListener('error', (event) => {
    // oxlint-disable-next-line no-console
    console.warn('Search Worker error:', event)

    workerError = new Error(FAILED_MSG)
    rejectPending(workerError)
    onFailure?.(workerError)
  })

  // A message that cannot be deserialized can never answer a pending request,
  // but the worker itself may still be alive, so later requests are allowed
  worker.addEventListener('messageerror', (event) => {
    // oxlint-disable-next-line no-console
    console.warn('Search Worker message error:', event)

    rejectPending(
      new Error('Failed to deserialize the response of the search worker.'),
    )
  })

  return {
    suggest: (
      query: string,
      locale?: string,
      searchOptions?: WorkerSearchOptions,
    ): Promise<string[]> =>
      request<string[]>('suggest', query, locale, searchOptions),

    search: (
      query: string,
      locale?: string,
      searchOptions?: WorkerSearchOptions,
    ): Promise<SearchResult[]> =>
      request<SearchResult[]>('search', query, locale, searchOptions),

    all: (
      query: string,
      locale?: string,
      searchOptions?: WorkerSearchOptions,
    ): Promise<QueryResult> =>
      request<QueryResult>('all', query, locale, searchOptions),

    terminate: (): void => {
      worker.terminate()

      workerError = new Error(WORKER_TERMINATED_MESSAGE)
      rejectPending(workerError)
    },
  }
}
