import { readFileSync } from 'node:fs'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { Page } from 'vuepress/core'

import { blogPlugin } from '../../src/node/index.js'
import type { BlogCategoryOptions } from '../../src/node/index.js'

interface BlogFrontmatter {
  blog?: {
    key: string
    name?: string
    type: 'category' | 'type'
  }
}

interface BlogPageData {
  excerpt?: string
}

// The exact page type that the plugin option callbacks receive.
type BlogPage = Parameters<BlogCategoryOptions['getter']>[0]

// The generated modules are `export const <name> = JSON.parse("<json>")`.
const readTempData = (tempFilePath: string): unknown => {
  const content = readFileSync(tempFilePath, 'utf-8')
  const raw =
    /JSON\.parse\((?<value>.*)\);/u.exec(content)?.groups?.value ?? '""'
  const value = JSON.parse(raw) as string

  return JSON.parse(value) as unknown
}

const readStore = (tempFilePath: string): Record<string, string> =>
  readTempData(tempFilePath) as Record<string, string>

type CategoriesData = Record<
  string,
  Record<
    string,
    { path: string; map: Record<string, { path: string; indexes: number[] }> }
  >
>

const readCategories = (tempFilePath: string): CategoriesData =>
  readTempData(tempFilePath) as CategoriesData

const getCategories = (page: BlogPage): string[] =>
  Array.isArray(page.frontmatter.category)
    ? (page.frontmatter.category as string[])
    : []

const isPost = (page: BlogPage): boolean =>
  page.frontmatter.category !== undefined

describe('blog plugin', () => {
  it('should generate the type and category index pages and their store', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'posts/a.md': '---\ntitle: A\ncategory:\n  - foo\n---\n# A\n\nAlpha',
        'posts/b.md': '---\ntitle: B\ncategory:\n  - bar\n---\n# B\n\nBeta',
      },
      plugins: [
        blogPlugin({
          category: [
            {
              getter: getCategories,
              itemPath: '/category/:name/',
              key: 'category',
              path: '/category/',
            },
          ],
          type: [{ filter: isPost, key: 'article', path: '/article/' }],
        }),
      ],
      prepare: true,
    })

    try {
      const paths = app.pages.map(({ path }) => path)

      expect(paths).toContain('/article/')
      expect(paths).toContain('/category/')
      expect(paths).toContain('/category/foo/')
      expect(paths).toContain('/category/bar/')

      const articlePage = app.pages.find(
        ({ path }) => path === '/article/',
      ) as Page
      const categoryItemPage = app.pages.find(
        ({ path }) => path === '/category/foo/',
      ) as Page

      expect((articlePage.frontmatter as BlogFrontmatter).blog).toStrictEqual({
        key: 'article',
        type: 'type',
      })
      expect(articlePage.frontmatter.layout).toBe('Layout')
      expect(
        (categoryItemPage.frontmatter as BlogFrontmatter).blog,
      ).toStrictEqual({ key: 'category', name: 'foo', type: 'category' })

      // The generated index pages are not collected as articles.
      const stored = readStore(app.dir.temp('blog/store.js'))

      expect(Object.values(stored).sort()).toStrictEqual([
        '/posts/a.html',
        '/posts/b.html',
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should keep the original page order when no sorter is given', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'posts/a.md': '---\ntitle: A\ncategory:\n  - foo\n---\n# A',
        'posts/b.md': '---\ntitle: B\ncategory:\n  - foo\n---\n# B',
        'posts/c.md': '---\ntitle: C\ncategory:\n  - foo\n---\n# C',
      },
      plugins: [
        blogPlugin({
          filter: (page): boolean => page.path.startsWith('/posts/'),
          category: [
            {
              getter: getCategories,
              itemPath: '/category/:name/',
              key: 'category',
              path: '/category/',
            },
          ],
          type: [
            {
              filter: (page): boolean => page.path.startsWith('/posts/'),
              key: 'article',
              path: '/article/',
            },
          ],
        }),
      ],
      prepare: true,
    })

    try {
      const stored = readStore(app.dir.temp('blog/store.js'))

      // The store indexes follow the page order the plugin collected them in.
      expect(Object.values(stored)).toStrictEqual([
        '/posts/a.html',
        '/posts/b.html',
        '/posts/c.html',
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should merge categories whose names share the same slug', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'posts/a.md': '---\ntitle: A\ncategory:\n  - Foo Bar\n---\n# A',
        'posts/b.md': '---\ntitle: B\ncategory:\n  - foo-bar\n---\n# B',
      },
      plugins: [
        blogPlugin({
          filter: (page): boolean => page.path.startsWith('/posts/'),
          category: [
            {
              getter: getCategories,
              itemPath: '/category/:name/',
              key: 'category',
              path: '/category/',
            },
          ],
        }),
      ],
      prepare: true,
    })

    try {
      const paths = app.pages.map(({ path }) => path)

      // Both category names slugify to `foo-bar`, so only one page may exist.
      expect(
        paths.filter((path) => path === '/category/foo-bar/'),
      ).toHaveLength(1)
      expect(new Set(paths).size).toBe(paths.length)

      // The merged category page lists the pages of both category names.
      const categories = readCategories(app.dir.temp('blog/category.js'))
      const entries = Object.entries(categories.category['/'].map)

      expect(entries).toHaveLength(1)

      const [entry] = entries
      const [name, { indexes }] = entry
      const stored = readStore(app.dir.temp('blog/store.js'))

      expect(['Foo Bar', 'foo-bar']).toContain(name)
      expect(indexes.map((index) => stored[index]).sort()).toStrictEqual([
        '/posts/a.html',
        '/posts/b.html',
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should generate a single page when a category and a type share a path', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'posts/a.md': '---\ntitle: A\ncategory:\n  - foo\n---\n# A',
      },
      plugins: [
        blogPlugin({
          filter: (page): boolean => page.path.startsWith('/posts/'),
          category: [
            {
              getter: getCategories,
              itemPath: false,
              key: 'category',
              path: '/index/',
            },
          ],
          type: [{ filter: isPost, key: 'article', path: '/index/' }],
        }),
      ],
      prepare: true,
    })

    try {
      const pages = app.pages.filter(({ path }) => path === '/index/')

      expect(pages).toHaveLength(1)
      expect((pages[0].frontmatter as BlogFrontmatter).blog).toStrictEqual({
        key: 'category',
        type: 'category',
      })
    } finally {
      app.cleanup()
    }
  })

  it('should generate an excerpt only for the filtered pages', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '---\nhome: true\n---\n# Home\n\nWelcome',
        'posts/a.md':
          '---\ntitle: A\ncategory:\n  - foo\n---\n# A\n\nAlpha content',
      },
      plugins: [blogPlugin({ type: [{ filter: isPost, key: 'article' }] })],
      prepare: true,
    })

    try {
      const homePage = app.pages.find(({ path }) => path === '/') as Page
      const articlePage = app.pages.find(
        ({ path }) => path === '/posts/a.html',
      ) as Page

      expect((homePage.data as BlogPageData).excerpt).toBeUndefined()
      expect((articlePage.data as BlogPageData).excerpt).toContain(
        'Alpha content',
      )
    } finally {
      app.cleanup()
    }
  })

  it('should inject getInfo into the route meta of the matched pages', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'posts/a.md': '---\ntitle: A\ncategory:\n  - foo\n---\n# A',
      },
      plugins: [
        blogPlugin({
          getInfo: (page): Record<string, string> => ({ title: page.title }),
          metaScope: '_blog',
          type: [{ filter: isPost, key: 'article' }],
        }),
      ],
      prepare: true,
    })

    try {
      const articlePage = app.pages.find(
        ({ path }) => path === '/posts/a.html',
      ) as Page

      expect(articlePage.routeMeta).toStrictEqual({ _blog: { title: 'A' } })
    } finally {
      app.cleanup()
    }
  })
})
