import { decodeData } from '@vuepress/helper/shared'
import { PathStore, getLocaleLanguage } from '@vuepress/search-helper'
import { describe, expect, it } from 'vitest'
import type { Bundler, Page } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { fs, path } from 'vuepress/utils'

import { createDeferredFs } from '../../../../tools/search-helper/tests/__fixtures__/deferredFs.js'
import { getSearchIndexStore } from '../src/node/generateIndex.js'
import {
  prepareSearchIndex,
  prepareStore,
  prepareWorkerOptions,
  removeSearchIndex,
  updateSearchIndex,
} from '../src/node/prepare.js'
import { decodeIndex } from '../src/shared/index.js'
import type { SearchIndex, SearchIndexStore } from '../src/shared/index.js'
import { getSearchResults } from '../src/worker/utils/getSearchResults.js'
import { emptyTheme } from './__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(import.meta.dirname, './__fixtures__/src'),
  dest: path.resolve(import.meta.dirname, './__fixtures__/dist'),
  theme: emptyTheme,
})

await app.init()

// Count the results of a query
const countResults = (index: SearchIndex, query: string): number =>
  getSearchResults(query, index).length

describe('index generation', () => {
  it('should build a searchable index store', () => {
    const store = new PathStore()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      new Map(),
    )

    // The fixtures only contain English pages, so they share the root locale
    const [locale] = Object.keys(searchIndexStore)

    expect(countResults(searchIndexStore[locale], 'paragraph')).toBeGreaterThan(
      0,
    )
  })

  it('should write the temp files of the dev server', async () => {
    const store = new PathStore()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      new Map(),
    )

    await prepareStore(app, store)
    await prepareSearchIndex(app, searchIndexStore)
    await prepareWorkerOptions(app, {})

    for (const file of [
      'flexsearch/store.js',
      'flexsearch/index.js',
      'flexsearch/worker-options.js',
      'flexsearch/root.js',
    ])
      expect(fs.existsSync(app.dir.temp(file))).toBe(true)
  })

  it('should write a locale chunk that can be decoded and searched', async () => {
    const store = new PathStore()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      new Map(),
    )

    await prepareSearchIndex(app, searchIndexStore)

    const content = fs.readFileSync(app.dir.temp('flexsearch/root.js'), 'utf-8')
    const encoded = JSON.parse(content.replace('export default ', '')) as string
    const index = decodeIndex(encoded)

    expect(countResults(index, 'paragraph')).toBeGreaterThan(0)
  })

  it('should embed the language of the locale in the chunk', async () => {
    const store = new PathStore()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      new Map(),
    )
    const [locale] = Object.keys(searchIndexStore)

    await prepareSearchIndex(app, searchIndexStore)

    const content = fs.readFileSync(app.dir.temp('flexsearch/root.js'), 'utf-8')
    const encoded = JSON.parse(content.replace('export default ', '')) as string
    // The tokenizer can not be serialized, so the language has to travel with
    // the index for it to be recreated on the other side
    const serialized = JSON.parse(decodeData(encoded)) as { lang: string }

    expect(serialized.lang).toBe(getLocaleLanguage(app, locale))
  })
})

describe('dev hot reload', () => {
  const makePage = (
    pagePath: string,
    title: string,
    content = 'Fresh content',
    pathLocale = '/',
    frontmatter: Record<string, unknown> = {},
  ): Parameters<typeof updateSearchIndex>[3] =>
    ({
      path: pagePath,
      pathLocale,
      title,
      frontmatter,
      data: {},
      contentRendered: `<h2 id="a">Section</h2><p>${content}</p>`,
    }) as unknown as Parameters<typeof updateSearchIndex>[3]

  const createContext = (): {
    searchIndexStore: SearchIndexStore
    store: PathStore
    indexesByPage: Map<string, string[]>
  } => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )

    return { searchIndexStore, store, indexesByPage }
  }

  it('should rewrite the path store when a page is added', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )
    const context = { searchIndexStore, store, indexesByPage }

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      makePage('/brand-new-page.html', 'Brand new page'),
    )

    // A page added during a hot reload gets a new index id, so the store has to
    // be rewritten, otherwise the client can not resolve the path of its
    // results
    const storeContent = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )

    expect(storeContent).toContain('/brand-new-page.html')
  })

  it('should drop the page from the path store when it is removed', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )
    const context = { searchIndexStore, store, indexesByPage }
    const page = makePage('/temporary-page.html', 'Temporary page')

    await updateSearchIndex(app, { indexContent: true }, context, page)
    await removeSearchIndex(app, context, page)

    const storeContent = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )

    expect(storeContent).not.toContain('/temporary-page.html')
  })

  it('should rewrite the path store for a locale without an index', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    // A page whose locale has no index yet, which happens when the first page
    // of a locale is deleted without ever being added
    const context = { searchIndexStore: {}, store, indexesByPage }
    const page = makePage('/temporary-page.html', 'Temporary page')

    store.addPath(page.path)

    await expect(removeSearchIndex(app, context, page)).resolves.toBeUndefined()

    const storeContent = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )

    expect(storeContent).not.toContain('/temporary-page.html')
  })

  it('should keep the path of a page whose content changed', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )
    const context = { searchIndexStore, store, indexesByPage }
    const oldPage = makePage('/updated-page.html', 'Old title', 'Old content')
    const newPage = makePage('/updated-page.html', 'New title', 'Fresh content')

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)
    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      newPage,
      oldPage,
    )

    const storeContent = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )
    const pathStore = JSON.parse(
      storeContent.replace('export const store = ', ''),
    ) as Record<number, string>
    const results = getSearchResults('Fresh content', searchIndexStore['/'])

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('New title')

    // Every result is linked through the path store, so an entry removed by the
    // update makes the link of the result `undefined`
    for (const { contents } of results) {
      for (const { id } of contents)
        expect(pathStore[id]).toBe('/updated-page.html')
    }

    // The documents of the content before the update are dropped
    expect(getSearchResults('Old content', searchIndexStore['/'])).toHaveLength(
      0,
    )
  })

  it('should drop the documents of a page whose path changed', async () => {
    const store = new PathStore()
    const indexesByPage = new Map<string, string[]>()
    const searchIndexStore = getSearchIndexStore(
      app,
      { indexContent: true },
      store,
      indexesByPage,
    )
    const context = { searchIndexStore, store, indexesByPage }
    const oldPage = makePage('/old-path.html', 'Old path')
    const newPage = {
      ...makePage('/new-path.html', 'New path'),
      pathLocale: '/zh/',
    } as unknown as Parameters<typeof updateSearchIndex>[3]

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)
    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      newPage,
      oldPage,
    )

    const storeContent = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )

    // The page used to be indexed under another path, so its documents have to
    // be dropped from the locale it belonged to
    expect(storeContent).not.toContain('/old-path.html')
    expect(storeContent).toContain('/new-path.html')
  })

  it('should not index a page excluded by the filter during hot reload', async () => {
    const context = createContext()
    const page = makePage(
      '/filtered/new-page.html',
      'Filtered out page',
      'Filtered content',
      '/zh/',
    )
    const filter = (candidate: Page): boolean =>
      !candidate.path.includes('/filtered/')

    await updateSearchIndex(app, { filter, indexContent: true }, context, page)

    // An excluded page must neither get indexed nor create the index of its
    // locale
    expect(context.searchIndexStore['/zh/']).toBeUndefined()
    expect(context.indexesByPage.has(page.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(page.path)
  })

  it('should not index a page with `search: false` during hot reload', async () => {
    const context = createContext()
    const page = makePage(
      '/hidden.html',
      'Unsearchable page',
      'Unindexed content',
      '/',
      { search: false },
    )
    const index = context.searchIndexStore['/']

    await updateSearchIndex(app, { indexContent: true }, context, page)

    expect(countResults(index, 'Unsearchable')).toBe(0)
    expect(countResults(index, 'Unindexed')).toBe(0)
    expect(context.indexesByPage.has(page.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(page.path)
  })

  it('should remove the index and store entry when a page disables search', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/toggle.html',
      'Toggle page',
      'Visible content',
      '/',
      {},
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    expect(
      countResults(context.searchIndexStore['/'], 'Visible'),
    ).toBeGreaterThan(0)
    expect(context.indexesByPage.has(oldPage.path)).toBe(true)
    expect(context.store.toJSON()).toContain(oldPage.path)

    const hiddenPage = makePage(
      '/toggle.html',
      'Toggle page',
      'Hidden content',
      '/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      hiddenPage,
      oldPage,
    )

    expect(countResults(context.searchIndexStore['/'], 'Visible')).toBe(0)
    expect(countResults(context.searchIndexStore['/'], 'Hidden')).toBe(0)
    expect(context.indexesByPage.has(hiddenPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(hiddenPage.path)
    expect(
      fs.readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8'),
    ).not.toContain(hiddenPage.path)
  })

  it('should keep a page with `search: false` excluded on later edits', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/toggle-edit.html',
      'Toggle page',
      'Visible content',
      '/',
      {},
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    const hiddenPage = makePage(
      '/toggle-edit.html',
      'Toggle page',
      'Hidden content',
      '/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      hiddenPage,
      oldPage,
    )

    const editedPage = makePage(
      '/toggle-edit.html',
      'Toggle page edited',
      'Still hidden',
      '/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      editedPage,
      hiddenPage,
    )

    expect(countResults(context.searchIndexStore['/'], 'Still')).toBe(0)
    expect(countResults(context.searchIndexStore['/'], 'Hidden')).toBe(0)
    expect(context.indexesByPage.has(editedPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(editedPage.path)
    expect(
      fs.readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8'),
    ).not.toContain(editedPage.path)
  })

  it('should remove the index and store entry when a page stops matching the filter', async () => {
    const context = createContext()
    const filter = (page: Page): boolean => page.frontmatter.exclude !== true
    const filterOptions = { filter, indexContent: true }
    const oldPage = makePage(
      '/filtered-change.html',
      'Filtered page',
      'Filtered before',
      '/',
      {},
    )

    await updateSearchIndex(app, filterOptions, context, oldPage)

    expect(
      countResults(context.searchIndexStore['/'], 'Filtered'),
    ).toBeGreaterThan(0)
    expect(context.indexesByPage.has(oldPage.path)).toBe(true)
    expect(context.store.toJSON()).toContain(oldPage.path)

    const excludedPage = makePage(
      '/filtered-change.html',
      'Filtered page',
      'Excluded now',
      '/',
      { exclude: true },
    )

    await updateSearchIndex(app, filterOptions, context, excludedPage, oldPage)

    expect(countResults(context.searchIndexStore['/'], 'Filtered')).toBe(0)
    expect(countResults(context.searchIndexStore['/'], 'Excluded')).toBe(0)
    expect(context.indexesByPage.has(excludedPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(excludedPage.path)
  })

  it('should drop the documents of a page that moves to an excluded path', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/move-eligible.html',
      'Movable page',
      'Movable content',
      '/',
      {},
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    expect(
      countResults(context.searchIndexStore['/'], 'Movable'),
    ).toBeGreaterThan(0)

    const newPage = makePage(
      '/zh/move-filtered.html',
      'Movable page',
      'Movable content',
      '/zh/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      newPage,
      oldPage,
    )

    expect(countResults(context.searchIndexStore['/'], 'Movable')).toBe(0)
    expect(context.searchIndexStore['/zh/']).toBeUndefined()
    expect(context.indexesByPage.has(oldPage.path)).toBe(false)
    expect(context.indexesByPage.has(newPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(oldPage.path)
    expect(context.store.toJSON()).not.toContain(newPage.path)
  })

  it('should update an eligible page when a filter is configured', async () => {
    const context = createContext()
    const filter = (page: Page): boolean => !page.path.includes('ignored')
    const filterOptions = { filter, indexContent: true }
    const oldPage = makePage(
      '/kept.html',
      'Kept page',
      'Original eligible',
      '/',
      {},
    )

    await updateSearchIndex(app, filterOptions, context, oldPage)

    expect(
      countResults(context.searchIndexStore['/'], 'Original'),
    ).toBeGreaterThan(0)
    expect(context.indexesByPage.has(oldPage.path)).toBe(true)

    const newPage = makePage(
      '/kept.html',
      'Kept page updated',
      'Replacement eligible',
      '/',
      {},
    )

    await updateSearchIndex(app, filterOptions, context, newPage, oldPage)

    expect(countResults(context.searchIndexStore['/'], 'Original')).toBe(0)
    expect(
      countResults(context.searchIndexStore['/'], 'Replacement'),
    ).toBeGreaterThan(0)
    expect(context.indexesByPage.has(newPage.path)).toBe(true)
    expect(context.store.toJSON()).toContain(newPage.path)
  })

  it('should remove the locale chunk when its last page disables search', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/ja/only.html',
      'Japan-only page',
      'Lonely content',
      '/ja/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    expect(context.searchIndexStore['/ja/']).toBeDefined()
    expect(fs.existsSync(app.dir.temp('flexsearch/ja.js'))).toBe(true)
    expect(
      fs.readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8'),
    ).toContain('"/ja/"')

    const hiddenPage = makePage(
      '/ja/only.html',
      'Japan-only page',
      'Lonely content',
      '/ja/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      hiddenPage,
      oldPage,
    )

    expect(context.searchIndexStore['/ja/']).toBeUndefined()
    expect(context.searchIndexStore['/']).toBeDefined()
    expect(context.indexesByPage.has(hiddenPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(hiddenPage.path)
    expect({
      chunk: fs.existsSync(app.dir.temp('flexsearch/ja.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/ja/"'),
      stored: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(hiddenPage.path),
    }).toStrictEqual({ chunk: false, registered: false, stored: false })
  })

  it('should evict an emptied locale when a page moves to an excluded locale', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/ko/only.html',
      'Korean-only page',
      'Moving content',
      '/ko/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    expect(context.searchIndexStore['/ko/']).toBeDefined()
    expect(fs.existsSync(app.dir.temp('flexsearch/ko.js'))).toBe(true)

    const newPage = makePage(
      '/fr/moved.html',
      'Korean-only page',
      'Moving content',
      '/fr/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      newPage,
      oldPage,
    )

    expect(context.searchIndexStore['/ko/']).toBeUndefined()
    expect(context.searchIndexStore['/fr/']).toBeUndefined()
    expect(context.indexesByPage.has(oldPage.path)).toBe(false)
    expect(context.indexesByPage.has(newPage.path)).toBe(false)

    const registry = fs.readFileSync(
      app.dir.temp('flexsearch/index.js'),
      'utf-8',
    )
    const storeJson = context.store.toJSON()
    const storeFile = fs.readFileSync(
      app.dir.temp('flexsearch/store.js'),
      'utf-8',
    )

    expect({
      oldStored: storeJson.includes('/ko/only.html'),
      newStored: storeJson.includes('/fr/moved.html'),
      oldChunk: fs.existsSync(app.dir.temp('flexsearch/ko.js')),
      newChunk: fs.existsSync(app.dir.temp('flexsearch/fr.js')),
      oldRegistered: registry.includes('"/ko/"'),
      newRegistered: registry.includes('"/fr/"'),
      oldStoredFile: storeFile.includes('/ko/only.html'),
    }).toStrictEqual({
      oldStored: false,
      newStored: false,
      oldChunk: false,
      newChunk: false,
      oldRegistered: false,
      newRegistered: false,
      oldStoredFile: false,
    })
  })

  it('should keep a locale chunk while another page in it stays indexed', async () => {
    const context = createContext()
    const firstPage = makePage(
      '/de/first.html',
      'First German page',
      'First German content',
      '/de/',
    )
    const secondPage = makePage(
      '/de/second.html',
      'Second German page',
      'Second German content',
      '/de/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, firstPage)
    await updateSearchIndex(app, { indexContent: true }, context, secondPage)

    const disabledPage = makePage(
      '/de/first.html',
      'First German page',
      'First German content',
      '/de/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      disabledPage,
      firstPage,
    )

    const index = context.searchIndexStore['/de/']

    expect(index).toBeDefined()
    expect(countResults(index, 'Second')).toBeGreaterThan(0)
    expect(countResults(index, 'First')).toBe(0)
    expect(context.indexesByPage.has(disabledPage.path)).toBe(false)
    expect(context.indexesByPage.has(secondPage.path)).toBe(true)

    const storeJson = context.store.toJSON()

    expect({
      disabledStored: storeJson.includes(disabledPage.path),
      secondStored: storeJson.includes(secondPage.path),
      chunk: fs.existsSync(app.dir.temp('flexsearch/de.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/de/"'),
      disabledStoredFile: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(disabledPage.path),
    }).toStrictEqual({
      disabledStored: false,
      secondStored: true,
      chunk: true,
      registered: true,
      disabledStoredFile: false,
    })
  })

  it('should recreate a locale after its excluded page is indexable again', async () => {
    const context = createContext()
    const page = makePage(
      '/it/again.html',
      'Italian-only page',
      'Recurring content',
      '/it/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, page)

    expect(context.searchIndexStore['/it/']).toBeDefined()
    expect(fs.existsSync(app.dir.temp('flexsearch/it.js'))).toBe(true)

    const hiddenPage = makePage(
      '/it/again.html',
      'Italian-only page',
      'Recurring content',
      '/it/',
      { search: false },
    )

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      hiddenPage,
      page,
    )

    expect(context.searchIndexStore['/it/']).toBeUndefined()
    expect(fs.existsSync(app.dir.temp('flexsearch/it.js'))).toBe(false)

    await updateSearchIndex(
      app,
      { indexContent: true },
      context,
      page,
      hiddenPage,
    )

    expect(context.searchIndexStore['/it/']).toBeDefined()
    expect(
      countResults(context.searchIndexStore['/it/'], 'Recurring'),
    ).toBeGreaterThan(0)
    // The recreated index has the same content as the first one, so the chunk
    // has to be written again instead of being skipped by the temp file cache
    expect({
      indexed: context.indexesByPage.has(page.path),
      stored: context.store.toJSON().includes(page.path),
      chunk: fs.existsSync(app.dir.temp('flexsearch/it.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/it/"'),
      storedFile: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(page.path),
    }).toStrictEqual({
      indexed: true,
      stored: true,
      chunk: true,
      registered: true,
      storedFile: true,
    })
  })

  it('should remove the locale chunk when its last page is deleted', async () => {
    const context = createContext()
    const page = makePage(
      '/da/only.html',
      'Danish-only page',
      'Deleted content',
      '/da/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, page)

    expect(context.searchIndexStore['/da/']).toBeDefined()
    expect(fs.existsSync(app.dir.temp('flexsearch/da.js'))).toBe(true)

    await removeSearchIndex(app, context, page)

    expect(context.searchIndexStore['/da/']).toBeUndefined()
    expect(context.indexesByPage.has(page.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain(page.path)
    expect({
      chunk: fs.existsSync(app.dir.temp('flexsearch/da.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/da/"'),
      stored: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(page.path),
    }).toStrictEqual({ chunk: false, registered: false, stored: false })
  })

  it('should not resurrect an emptied locale chunk after concurrent updates', async () => {
    const context = createContext()
    const firstPage = makePage(
      '/nl/first.html',
      'First Dutch page',
      'First Dutch content',
      '/nl/',
    )
    const secondPage = makePage(
      '/nl/second.html',
      'Second Dutch page',
      'Second Dutch content',
      '/nl/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, firstPage)
    await updateSearchIndex(app, { indexContent: true }, context, secondPage)

    const hiddenFirstPage = makePage(
      '/nl/first.html',
      'First Dutch page',
      'First Dutch content',
      '/nl/',
      { search: false },
    )
    const hiddenSecondPage = makePage(
      '/nl/second.html',
      'Second Dutch page',
      'Second Dutch content',
      '/nl/',
      { search: false },
    )
    const gate = createDeferredFs()

    try {
      // The first update starts writing the locale chunk while the second one
      // removes the last indexed page of the locale
      const firstUpdate = updateSearchIndex(
        app,
        { indexContent: true },
        context,
        hiddenFirstPage,
        firstPage,
      )
      await gate.waitForPending()
      const secondUpdate = updateSearchIndex(
        app,
        { indexContent: true },
        context,
        hiddenSecondPage,
        secondPage,
      )

      await gate.drain('remove-first')
      await Promise.all([firstUpdate, secondUpdate])
    } finally {
      gate.restore()
    }

    expect(context.searchIndexStore['/nl/']).toBeUndefined()
    expect(context.indexesByPage.has(firstPage.path)).toBe(false)
    expect(context.indexesByPage.has(secondPage.path)).toBe(false)
    expect(context.store.toJSON()).not.toContain('/nl/')
    expect({
      chunk: fs.existsSync(app.dir.temp('flexsearch/nl.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/nl/"'),
      stored: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes('/nl/'),
    }).toStrictEqual({ chunk: false, registered: false, stored: false })
  })

  it('should not remove a locale chunk recreated by a concurrent update', async () => {
    const context = createContext()
    const oldPage = makePage(
      '/pl/old.html',
      'Old Polish page',
      'Old Polish content',
      '/pl/',
    )

    await updateSearchIndex(app, { indexContent: true }, context, oldPage)

    const newPage = makePage(
      '/pl/new.html',
      'New Polish page',
      'New Polish content',
      '/pl/',
    )
    const gate = createDeferredFs()

    try {
      // The page removal removes the locale chunk while the concurrent update
      // creates and indexes a new page in the same locale
      const removal = removeSearchIndex(app, context, oldPage)
      await gate.waitForPending()
      const recreation = updateSearchIndex(
        app,
        { indexContent: true },
        context,
        newPage,
      )

      await gate.drain('write-first')
      await Promise.all([removal, recreation])
    } finally {
      gate.restore()
    }

    expect(context.searchIndexStore['/pl/']).toBeDefined()
    expect(context.indexesByPage.has(oldPage.path)).toBe(false)
    expect(context.indexesByPage.has(newPage.path)).toBe(true)
    expect(
      countResults(context.searchIndexStore['/pl/'], 'New'),
    ).toBeGreaterThan(0)
    expect(context.store.toJSON()).not.toContain(oldPage.path)
    expect(context.store.toJSON()).toContain(newPage.path)
    expect({
      chunk: fs.existsSync(app.dir.temp('flexsearch/pl.js')),
      registered: fs
        .readFileSync(app.dir.temp('flexsearch/index.js'), 'utf-8')
        .includes('"/pl/"'),
      oldStored: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(oldPage.path),
      newStored: fs
        .readFileSync(app.dir.temp('flexsearch/store.js'), 'utf-8')
        .includes(newPage.path),
    }).toStrictEqual({
      chunk: true,
      registered: true,
      oldStored: false,
      newStored: true,
    })
  })
})
