import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { catalogPlugin } from '../../src/node/index.js'

// The pages below only exist as files, so the catalog plugin has to generate
// `/foo/`, `/foo/bar/` and `/foo/baz/` itself.
const files = {
  'foo/bar/a.md': '# A',
  'foo/bar/b.md': '# B',
  'foo/baz/c.md': '# C',
}

const getPagePaths = async (
  exclude?: (RegExp | string)[],
): Promise<string[]> => {
  const app = await createTestApp({
    files,
    plugins: [catalogPlugin({ exclude })],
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
    const paths = await getPagePaths(['/foo/'])

    expect(paths).not.toContain('/foo/')
    expect(paths).toContain('/foo/bar/')
    expect(paths).toContain('/foo/baz/')
  })

  it('should normalize a string pattern as a folder path', async () => {
    const paths = await getPagePaths(['foo'])

    expect(paths).not.toContain('/foo/')
    expect(paths).toContain('/foo/bar/')
  })

  it('should exclude subfolders for a regular expression pattern', async () => {
    const paths = await getPagePaths([/^\/foo\//u])

    expect(paths).not.toContain('/foo/')
    expect(paths).not.toContain('/foo/bar/')
    expect(paths).not.toContain('/foo/baz/')
  })

  it('should ignore the stateful flags of a regular expression pattern', async () => {
    const paths = await getPagePaths([/^\/foo\//gu])

    expect(paths).not.toContain('/foo/')
    expect(paths).not.toContain('/foo/bar/')
    expect(paths).not.toContain('/foo/baz/')
  })
})
