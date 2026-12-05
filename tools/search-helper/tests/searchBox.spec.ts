// @vitest-environment happy-dom
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import SearchBox from '../src/client/components/SearchBox.js'
import type {
  SearchClientConfig,
  SearchClientOptions,
} from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'

const createConfig = (
  hotKeys: SearchClientOptions['hotKeys'],
): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 5,
    resultHistoryCount: 5,
    hotKeys,
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
  },
  // only the text used by the search box is needed by this test
  locales: {
    '/': { search: 'Search' },
  } as unknown as SearchClientConfig['locales'],
  store: {},
})

const mountSearchBox = async (): Promise<
  Awaited<ReturnType<typeof mountVuePress>>
> => {
  const container = document.createElement('div')

  document.body.append(container)

  return mountVuePress({
    attachTo: container,
    page: { path: '/' },
    rootComponent: SearchBox,
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

describe('search box', () => {
  it('should render the key hint of a string hotkey', async () => {
    setSearchClientConfig(createConfig(['s']))

    const wrapper = await mountSearchBox()

    expect(
      wrapper.findAll('.vp-search-key').map((key) => key.text()),
    ).toStrictEqual(['S'])
  })

  it('should render a modifier and the key of an object hotkey', async () => {
    setSearchClientConfig(createConfig([{ key: 'k', ctrl: true }]))

    const wrapper = await mountSearchBox()
    const keys = wrapper.findAll('.vp-search-key').map((key) => key.text())

    expect(keys).toHaveLength(2)
    expect(keys.at(-1)).toBe('K')
  })
})
