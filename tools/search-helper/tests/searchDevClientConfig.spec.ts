import { describe, expect, it, vi } from 'vitest'

import { createSearchDevClientConfig } from '../src/client/config.js'
import { getSearchClientConfig } from '../src/client/define.js'
import type { SearchClientConfig } from '../src/client/define.js'
import { getResultPath } from '../src/client/utils/getResultPath.js'
import {
  getSearchWorker,
  terminateSearchWorker,
} from '../src/client/utils/searchWorker.js'

class MockWorker {
  terminated = false

  // oxlint-disable-next-line eslint/class-methods-use-this
  addEventListener = (): void => {}

  // oxlint-disable-next-line eslint/class-methods-use-this
  postMessage = (): void => {}

  terminate(): void {
    this.terminated = true
  }
}

const createConfig = (
  store: Record<number, string>,
  createDevWorker: () => Worker,
): SearchClientConfig => ({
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
  store,
  createDevWorker,
})

describe(createSearchDevClientConfig, () => {
  it('should terminate the previous worker and install the new store', () => {
    vi.stubGlobal('__VUEPRESS_DEV__', true)

    try {
      const firstWorker = new MockWorker()

      createSearchDevClientConfig(
        createConfig(
          { 0: '/old.html' },
          () => firstWorker as unknown as Worker,
        ),
      )

      const sharedWorker = getSearchWorker()

      expect(firstWorker.terminated).toBe(false)

      const secondWorker = new MockWorker()

      createSearchDevClientConfig(
        createConfig(
          { 0: '/new.html' },
          () => secondWorker as unknown as Worker,
        ),
      )

      expect(firstWorker.terminated).toBe(true)
      expect(secondWorker.terminated).toBe(false)
      expect(getSearchClientConfig().store).toStrictEqual({ 0: '/new.html' })
      expect(
        getResultPath({
          type: 'title',
          id: 0,
          display: [],
        }),
      ).toBe('/new.html')

      const refreshedWorker = getSearchWorker()

      expect(refreshedWorker).not.toBe(sharedWorker)
    } finally {
      terminateSearchWorker()
      vi.unstubAllGlobals()
    }
  })
})
