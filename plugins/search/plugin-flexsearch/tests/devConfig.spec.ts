import {
  getSearchClientConfig,
  terminateSearchWorker,
} from '@vuepress/search-helper/client'
import { stubClientDefines } from '@vuepress/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

// The registry and store are generated modules of a site, which do not exist in a test
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@temp/flexsearch/index.js', () => ({ default: {}, version: 'first' }))
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('@temp/flexsearch/store.js', () => ({ store: { 0: '/first.html' } }))

class MockWorker {
  readonly options: WorkerOptions | undefined

  constructor(_url: URL | string, options?: WorkerOptions) {
    this.options = options
  }

  // oxlint-disable-next-line eslint/class-methods-use-this
  addEventListener = (): void => {}

  // oxlint-disable-next-line eslint/class-methods-use-this
  postMessage = (): void => {}

  // oxlint-disable-next-line eslint/class-methods-use-this
  terminate = (): void => {}
}

describe('dev client config', () => {
  let restore: (() => void) | undefined

  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    terminateSearchWorker()
    restore?.()
    restore = undefined
    vi.unstubAllGlobals()
  })

  it('should create the dev worker with the generated registry version', async () => {
    vi.stubGlobal('Worker', MockWorker)
    restore = stubClientDefines({
      __FLEXSEARCH_CUSTOM_FIELDS__: {},
      __FLEXSEARCH_LOCALES__: {},
      __FLEXSEARCH_OPTIONS__: {
        hotKeys: [],
        queryHistoryCount: 5,
        resultHistoryCount: 5,
        searchDelay: 150,
        suggestDelay: 0,
        suggestion: true,
        worker: 'flexsearch.worker.js',
        workerIdleTimeout: 60_000,
      },
    })

    await import('../src/client/config.dev.js')

    const config = getSearchClientConfig()

    expect(config.store).toStrictEqual({ 0: '/first.html' })

    const worker = config.createDevWorker?.()

    expect(worker).toBeInstanceOf(MockWorker)
    expect((worker as unknown as MockWorker).options).toStrictEqual({
      name: 'search-first',
      type: 'module',
    })
  })
})
