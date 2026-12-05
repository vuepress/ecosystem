import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { getSidebarInfo } from '../../src/node/getSidebarInfo.js'
import { getSidebarSorter } from '../../src/node/getSidebarSorter.js'
import type { SidebarDirInfo } from '../../src/shared/index.js'

const sorters = getSidebarSorter(['filename'])

describe(getSidebarInfo, () => {
  it('should resolve the normalized information of the pages and skip the hidden ones', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '---\ntitle: Home\n---\n',
        'page2.md':
          '---\ntitle: Page 2\nshortTitle: P2\norder: 2\nicon: page-icon\n---\n',
        'page1.md': '---\ntitle: Page 1\norder: 1\n---\n',
        'hidden.md': '---\ntitle: Hidden\nindex: false\n---\n',
      },
    })

    try {
      const items = getSidebarInfo({ pages: app.pages, sorters, scope: '' })

      // the filename sorter compares case-insensitively, so the pages come
      // before `README.md` and the hidden page is skipped
      expect(items).toMatchObject([
        {
          type: 'file',
          filename: 'page1.md',
          text: 'Page 1',
          order: 1,
          link: '/page1.html',
        },
        {
          type: 'file',
          filename: 'page2.md',
          text: 'P2',
          order: 2,
          link: '/page2.html',
          icon: 'page-icon',
        },
        {
          type: 'file',
          filename: 'README.md',
          text: 'Home',
          order: null,
          link: '/',
        },
      ])
      expect(items).toHaveLength(3)

      expect(items[2].pageData).toMatchObject({ path: '/' })
    } finally {
      app.cleanup()
    }
  })

  it('should resolve the normalized group of a directory from its README.md', async () => {
    const app = await createTestApp({
      files: {
        'guide/README.md':
          '---\ntitle: Guide\ndir:\n  text: Guide Group\n  icon: guide-icon\n  collapsible: false\n  order: 3\n  link: true\n---\n',
        'guide/a.md': '---\ntitle: A\n---\n',
        'guide/b.md': '---\ntitle: B\nicon: b-icon\n---\n',
      },
    })

    try {
      expect(
        getSidebarInfo({ pages: app.pages, sorters, scope: '' }),
      ).toMatchObject([
        {
          type: 'dir',
          dirname: 'guide',
          text: 'Guide Group',
          link: '/guide/',
          icon: 'guide-icon',
          order: 3,
          collapsible: false,
          expanded: false,
          children: [
            {
              type: 'file',
              filename: 'a.md',
              text: 'A',
              link: '/guide/a.html',
            },
            {
              type: 'file',
              filename: 'b.md',
              text: 'B',
              link: '/guide/b.html',
              icon: 'b-icon',
            },
          ],
        },
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should resolve the normalized group of a directory from its index.md', async () => {
    const app = await createTestApp({
      files: {
        'guide/index.md':
          '---\ntitle: Index Guide\ndir:\n  text: Index Group\n  link: true\n---\n',
        'guide/a.md': '---\ntitle: A\n---\n',
      },
    })

    try {
      // VuePress publishes `index.md` as the index of its directory, so it
      // provides the information of the group like `README.md` does
      expect(
        getSidebarInfo({ pages: app.pages, sorters, scope: '' }),
      ).toMatchObject([
        {
          type: 'dir',
          dirname: 'guide',
          text: 'Index Group',
          link: '/guide/',
          children: [
            {
              type: 'file',
              filename: 'a.md',
              text: 'A',
              link: '/guide/a.html',
            },
          ],
        },
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should prefer README.md over index.md as the index of a directory', async () => {
    const app = await createTestApp({
      files: {
        'guide/README.md':
          '---\ntitle: Readme Guide\ndir:\n  link: true\n---\n',
        'guide/index.md': '---\ntitle: Index Guide\ndir:\n  link: true\n---\n',
        'guide/a.md': '',
      },
    })

    try {
      const [dir] = getSidebarInfo({ pages: app.pages, sorters, scope: '' })

      expect(dir).toMatchObject({
        type: 'dir',
        dirname: 'guide',
        text: 'Readme Guide',
        link: '/guide/',
      })
      // the index page is the link of the group, whichever index file the
      // directory provides
      expect((dir as SidebarDirInfo).children).toMatchObject([
        { type: 'file', filename: 'a.md' },
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should expand a collapsible group only when it is requested', async () => {
    const app = await createTestApp({
      files: {
        'expanded/README.md': '---\ndir:\n  expanded: true\n---\n',
        'expanded/a.md': '',
        'not-expanded/README.md':
          '---\ndir:\n  expanded: true\n  collapsible: false\n---\n',
        'not-expanded/a.md': '',
      },
    })

    try {
      const items = getSidebarInfo({ pages: app.pages, sorters, scope: '' })

      expect(items).toMatchObject([
        {
          dirname: 'expanded',
          collapsible: true,
          expanded: true,
        },
        {
          dirname: 'not-expanded',
          collapsible: false,
          expanded: false,
        },
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should resolve a directory without README.md from its name', async () => {
    const app = await createTestApp({
      files: { 'no_readme/a.md': '' },
    })

    try {
      expect(
        getSidebarInfo({ pages: app.pages, sorters, scope: '' }),
      ).toMatchObject([
        {
          type: 'dir',
          dirname: 'no_readme',
          text: 'No Readme',
          order: null,
          collapsible: true,
          expanded: false,
          pageData: null,
        },
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should skip the directories excluded by their README.md', async () => {
    const app = await createTestApp({
      files: {
        'hidden/README.md': '---\ndir:\n  index: false\n---\n',
        'hidden/a.md': '',
        'visible/a.md': '',
      },
    })

    try {
      const dirnames = getSidebarInfo({ pages: app.pages, sorters, scope: '' })
        .filter((item): item is SidebarDirInfo => item.type === 'dir')
        .map((item) => item.dirname)

      expect(dirnames).toStrictEqual(['visible'])
    } finally {
      app.cleanup()
    }
  })

  it('should normalize the date of the pages', async () => {
    const app = await createTestApp({
      files: {
        'a.md': '---\ndate: 2024-01-01\n---\n',
        'b.md': '---\ndate: not-a-date\n---\n',
      },
    })

    try {
      const items = getSidebarInfo({
        pages: app.pages,
        sorters: getSidebarSorter(['date']),
        scope: '',
      })

      expect(items[0]).toMatchObject({
        filename: 'a.md',
        date: new Date('2024-01-01'),
      })
      expect(items[0].date).toBeInstanceOf(Date)
      expect(items[1].date).toBeUndefined()
    } finally {
      app.cleanup()
    }
  })

  it('should build the page map only once per call', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '---\ntitle: Home\n---\n',
        'guide/README.md': '---\ntitle: Guide\ndir:\n  link: true\n---\n',
        'guide/a.md': '---\ntitle: A\n---\n',
        'config/README.md': '---\ntitle: Config\ndir:\n  link: true\n---\n',
        'config/b.md': '---\ntitle: B\n---\n',
      },
    })

    try {
      const setPage = vi.spyOn(Map.prototype, 'set')
      const pages = new Set<unknown>(app.pages)

      // every page of the site enters the page map exactly once, even though
      // the sidebar has nested directories
      getSidebarInfo({ pages: app.pages, sorters, scope: '' })

      expect(
        setPage.mock.calls.filter(([, value]) => pages.has(value)),
      ).toHaveLength(app.pages.length)
    } finally {
      vi.restoreAllMocks()
      app.cleanup()
    }
  })

  it('should reflect the pages added to the pages array after a previous call', async () => {
    const app = await createTestApp({
      files: {
        'guide/README.md': '---\ntitle: Guide\ndir:\n  link: true\n---\n',
        'guide/a.md': '---\ntitle: A\n---\n',
      },
    })

    try {
      const options = { pages: app.pages, sorters, scope: 'guide/' }

      // warm up the sidebar information of the first call
      getSidebarInfo(options)

      // the dev server appends the page to the pages array in place, so the
      // next call must not reuse the page map of the first one
      app.pages.push({
        path: '/guide/b.html',
        filePathRelative: 'guide/b.md',
        title: 'B',
        frontmatter: { title: 'B' },
        data: {},
      } as unknown as (typeof app.pages)[number])

      expect(getSidebarInfo(options)).toMatchObject([
        { type: 'file', filename: 'a.md' },
        { type: 'file', filename: 'b.md' },
        { type: 'file', filename: 'README.md' },
      ])
    } finally {
      app.cleanup()
    }
  })
})
