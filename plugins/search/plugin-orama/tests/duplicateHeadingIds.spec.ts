import { search } from '@orama/orama'
import { PathStore } from '@vuepress/search-helper'
import { describe, expect, it } from 'vitest'
import type { Bundler, Page } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { getSearchIndexStore } from '../src/node/generateIndex.js'
import { updateSearchIndex } from '../src/node/prepare.js'
import type { SearchIndex } from '../src/shared/index.js'
import { emptyTheme } from './__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(import.meta.dirname, './__fixtures__/src'),
  dest: path.resolve(import.meta.dirname, './__fixtures__/dist'),
  theme: emptyTheme,
})

await app.init()

const countResults = (index: SearchIndex, query: string): number =>
  (
    search(index, {
      term: query,
      threshold: 0,
      limit: 10,
    }) as { hits: unknown[] }
  ).hits.length

const makeDuplicatePage = (): Page =>
  ({
    path: '/duplicate-heading-ids.html',
    pathLocale: '/',
    title: 'Duplicate heading ids',
    frontmatter: {},
    data: {
      excerpt: '<h2 id="demo">Demo</h2><p>Quixotic excerpt body.</p>',
    },
    contentRendered:
      '<h2 id="demo">Demo</h2><p>Main body.</p><h2 id="demo">Second demo</h2><p>More main body.</p>',
  }) as unknown as Page

describe('duplicate heading ids', () => {
  it('should index a page whose excerpt heading is repeated in its content', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = await getSearchIndexStore(
      app,
      {},
      store,
      indexesByPage,
    )
    const context = { searchIndexStore, store, indexesByPage }
    const page = makeDuplicatePage()

    await expect(
      updateSearchIndex(app, {}, context, page),
    ).resolves.toBeUndefined()

    const index = searchIndexStore['/']

    expect(index).toBeDefined()
    expect(countResults(index, 'Quixotic')).toBeGreaterThan(0)
    expect(indexesByPage.get(page.path)).toHaveLength(2)
  })
})
