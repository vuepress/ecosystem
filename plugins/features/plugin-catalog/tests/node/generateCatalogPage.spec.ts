import type { TestAppOptions } from '@vuepress/test-utils'
import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { catalogPlugin } from '../../src/node/index.js'
import type { CatalogPluginOptions } from '../../src/node/options.js'

// The pages below only exist as files, so the catalog plugin has to generate
// `/foo/`, `/foo/bar/` and `/foo/baz/` itself.
const files = {
  'foo/bar/a.md': '# A',
  'foo/bar/b.md': '# B',
  'foo/baz/c.md': '# C',
}

const getPagePaths = async (
  pluginOptions: CatalogPluginOptions = {},
  appOptions: TestAppOptions = {},
): Promise<string[]> => {
  const app = await createTestApp({
    files,
    ...appOptions,
    plugins: [catalogPlugin(pluginOptions), ...(appOptions.plugins ?? [])],
  })

  try {
    return app.pages.map(({ path }) => path)
  } finally {
    app.cleanup()
  }
}

describe('catalog page generation', () => {
  it('should generate every parent folder by default', async () => {
    await expect(getPagePaths()).resolves.toStrictEqual(
      expect.arrayContaining(['/foo/', '/foo/bar/', '/foo/baz/']),
    )
  })

  it('should only exclude the exact folder for a string pattern', async () => {
    const paths = await getPagePaths({ exclude: ['/foo/'] })

    expect(paths).not.toContain('/foo/')
    expect(paths).toContain('/foo/bar/')
    expect(paths).toContain('/foo/baz/')
  })

  it('should normalize a string pattern as a folder path', async () => {
    const paths = await getPagePaths({ exclude: ['foo'] })

    expect(paths).not.toContain('/foo/')
    expect(paths).toContain('/foo/bar/')
  })

  it('should exclude subfolders for a regular expression pattern', async () => {
    const paths = await getPagePaths({ exclude: [/^\/foo\//u] })

    expect(paths).not.toContain('/foo/')
    expect(paths).not.toContain('/foo/bar/')
    expect(paths).not.toContain('/foo/baz/')
  })

  it('should ignore the stateful flags of a regular expression pattern', async () => {
    const paths = await getPagePaths({ exclude: [/^\/foo\//gu] })

    expect(paths).not.toContain('/foo/')
    expect(paths).not.toContain('/foo/bar/')
    expect(paths).not.toContain('/foo/baz/')
  })
})

describe('catalog page generation with locales', () => {
  it('should generate catalogs up to the root locale', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'a.md': '# A',
          'foo/b.md': '# B',
        },
        locales: {
          '/': { lang: 'en-US' },
        },
      },
    )

    expect(paths).toContain('/a.html')
    expect(paths).toContain('/foo/b.html')
    expect(paths).toContain('/foo/')
    expect(paths.filter((path) => path === '/')).toHaveLength(1)
  })

  it('should generate catalogs up to a /zh/ locale', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'README.md': '# Home',
          'zh/a.md': '# A',
          'zh/foo/b.md': '# B',
        },
        locales: {
          '/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
        },
      },
    )

    expect(paths).toContain('/zh/a.html')
    expect(paths).toContain('/zh/foo/b.html')
    expect(paths).toContain('/zh/foo/')
    expect(paths.filter((path) => path === '/zh/')).toHaveLength(1)
  })

  it('should generate catalogs for a locale path that contains `%`', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'README.md': '# Home',
          'a%b/c.md': '# C',
          'a%b/foo/d.md': '# D',
        },
        locales: {
          '/': { lang: 'en-US' },
          '/a%b/': { lang: 'en-US' },
        },
      },
    )

    // Core sanitizes `%` to `_` when it resolves the page path, so the locale
    // path has to be normalized in the same way before it is compared.
    expect(paths).toContain('/a_b/c.html')
    expect(paths).toContain('/a_b/foo/d.html')
    expect(paths).toContain('/a_b/foo/')
    expect(paths.filter((path) => path === '/a_b/')).toHaveLength(1)
  })

  it('should generate catalogs for a locale path without a trailing slash', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'README.md': '# Home',
          'zh/a.md': '# A',
        },
        locales: {
          '/': { lang: 'en-US' },
          '/zh': { lang: 'zh-CN' },
        },
      },
    )

    expect(paths).toContain('/zh/a.html')
    expect(paths.filter((path) => path === '/zh/')).toHaveLength(1)
  })

  it('should generate catalogs for a non-ASCII locale path', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'README.md': '# Home',
          '中/a.md': '# A',
          '中/foo/b.md': '# B',
        },
        locales: {
          '/': { lang: 'en-US' },
          '/中/': { lang: 'zh-CN' },
        },
      },
    )

    expect(paths).toContain('/%E4%B8%AD/a.html')
    expect(paths).toContain('/%E4%B8%AD/foo/b.html')
    expect(paths).toContain('/%E4%B8%AD/foo/')
    expect(paths.filter((path) => path === '/%E4%B8%AD/')).toHaveLength(1)
  })

  it('should not generate catalogs for a permalink outside the locale', async () => {
    const paths = await getPagePaths(
      {},
      {
        files: {
          'README.md': '# Home',
          'zh/a.md': '---\npermalink: /en/out/\n---\n\n# A',
        },
        locales: {
          '/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
        },
      },
    )

    expect(paths).toContain('/en/out/')
    expect(paths).not.toContain('/zh/')
  })
})
