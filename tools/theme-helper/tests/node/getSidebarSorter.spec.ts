import { describe, expect, it } from 'vitest'

import {
  getSidebarSorter,
  sidebarDateDescSorter,
  sidebarDateSorter,
  sidebarFilenameSorter,
  sidebarOrderSorter,
  sidebarReadmeSorter,
  sidebarTitleSorter,
} from '../../src/node/getSidebarSorter.js'
import type {
  SidebarDirInfo,
  SidebarFileInfo,
  SidebarInfo,
} from '../../src/shared/index.js'

const createFile = (
  filename: string,
  options: Partial<SidebarFileInfo> = {},
): SidebarFileInfo => ({
  type: 'file',
  filename,
  text: filename.replace(/\.md$/u, ''),
  link: `/${filename.replace(/\.md$/u, '.html')}`,
  order: null,
  pageData: null,
  ...options,
})

const createDir = (
  dirname: string,
  options: Partial<SidebarDirInfo> = {},
): SidebarDirInfo => ({
  type: 'dir',
  dirname,
  text: dirname,
  order: null,
  collapsible: true,
  expanded: false,
  children: [],
  pageData: null,
  ...options,
})

const orderSorter = (infoA: SidebarInfo, infoB: SidebarInfo): number =>
  (infoA.order ?? 0) - (infoB.order ?? 0)

const sort = (
  items: SidebarInfo[],
  sorter?: Parameters<typeof getSidebarSorter>[0],
): string[] =>
  items
    .sort((infoA, infoB) => {
      for (const sorterFunction of getSidebarSorter(sorter)) {
        const result = sorterFunction(infoA, infoB)

        if (result !== 0) return result
      }

      return 0
    })
    .map((item) => (item.type === 'file' ? item.filename : item.dirname))

describe(getSidebarSorter, () => {
  it('should resolve the built-in keywords', () => {
    expect(getSidebarSorter('order')).toStrictEqual([sidebarOrderSorter])
    expect(getSidebarSorter(['readme', 'date'])).toStrictEqual([
      sidebarReadmeSorter,
      sidebarDateSorter,
    ])
  })

  it('should use a custom sorter function', () => {
    expect(getSidebarSorter(orderSorter)).toStrictEqual([orderSorter])
  })

  it('should fall back to the default sorters', () => {
    expect(getSidebarSorter()).toStrictEqual([
      sidebarReadmeSorter,
      sidebarOrderSorter,
      sidebarTitleSorter,
      sidebarFilenameSorter,
    ])
    expect(getSidebarSorter([])).toStrictEqual([
      sidebarReadmeSorter,
      sidebarOrderSorter,
      sidebarTitleSorter,
      sidebarFilenameSorter,
    ])
  })

  it('should put the README.md in front of the other items', () => {
    expect(
      sort([createFile('a.md'), createFile('README.md')], 'readme'),
    ).toStrictEqual(['README.md', 'a.md'])
    // VuePress publishes `index.md` as the index of its directory as well
    expect(
      sort([createFile('a.md'), createFile('index.md')], 'readme'),
    ).toStrictEqual(['index.md', 'a.md'])
    // two index files of a directory are equal, so that the sort is stable
    expect(
      sidebarReadmeSorter(createFile('README.md'), createFile('index.md')),
    ).toBe(0)
  })

  it('should sort by the order', () => {
    const items = [
      createFile('none.md'),
      createFile('negative.md', { order: -1 }),
      createFile('second.md', { order: 2 }),
      createFile('first.md', { order: 1 }),
    ]

    expect(sort(items, 'order')).toStrictEqual([
      'first.md',
      'second.md',
      'none.md',
      'negative.md',
    ])
  })

  it('should sort by the filename naturally and put files before directories', () => {
    expect(
      sort(
        [
          createDir('guide'),
          createFile('page10.md'),
          createFile('page2.md'),
          createFile('guide.md'),
        ],
        'filename',
      ),
    ).toStrictEqual(['guide.md', 'guide', 'page2.md', 'page10.md'])
  })

  it('should sort by the date', () => {
    const older = createFile('older.md', {
      date: new Date('2024-01-01'),
    })
    const newer = createFile('newer.md', {
      date: new Date('2025-01-01'),
    })
    const noDate = createFile('no-date.md')

    expect([newer, noDate, older].sort(sidebarDateSorter)).toStrictEqual([
      older,
      newer,
      noDate,
    ])
    expect(sidebarDateDescSorter(older, newer)).toBeGreaterThan(0)
    expect([older, noDate, newer].sort(sidebarDateDescSorter)).toStrictEqual([
      newer,
      older,
      noDate,
    ])
  })

  it('should sort by the title', () => {
    expect(
      sort(
        [
          createFile('b.md', { text: 'Item 10' }),
          createFile('a.md', { text: 'Item 2' }),
        ],
        'title',
      ),
    ).toStrictEqual(['a.md', 'b.md'])
  })
})

describe(sidebarOrderSorter, () => {
  it('should put positive orders first, then items without order, then negative ones', () => {
    expect(
      sort(
        [
          createFile('a.md', { order: 5 }),
          createFile('b.md'),
          createFile('c.md', { order: -3 }),
          createFile('d.md', { order: 0 }),
        ],
        'order',
      ),
    ).toStrictEqual(['a.md', 'b.md', 'd.md', 'c.md'])
  })

  it('should treat `0` as no order', () => {
    expect(
      sidebarOrderSorter(createFile('a.md', { order: 0 }), createFile('b.md')),
    ).toBe(0)
    expect(
      sidebarOrderSorter(
        createFile('a.md', { order: 0 }),
        createFile('b.md', { order: -1 }),
      ),
    ).toBeLessThan(0)
    expect(
      sidebarOrderSorter(
        createFile('a.md', { order: -1 }),
        createFile('b.md', { order: 0 }),
      ),
    ).toBeGreaterThan(0)
  })

  it('should be antisymmetric for `0` and negative orders', () => {
    const zero = createFile('a.md', { order: 0 })
    const negative = createFile('b.md', { order: -1 })

    expect(sidebarOrderSorter(zero, negative)).toBe(
      -sidebarOrderSorter(negative, zero),
    )
    expect(sidebarOrderSorter(zero, zero)).toBe(0)
  })

  it('should sort negative orders in ascending order', () => {
    expect(
      sidebarOrderSorter(
        createFile('a.md', { order: -5 }),
        createFile('b.md', { order: -1 }),
      ),
    ).toBeLessThan(0)
  })
})
