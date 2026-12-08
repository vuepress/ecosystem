import { describe, expect, it } from 'vitest'

import { getCatalogPaths } from '../../src/node/getCatalogPaths.js'

describe(getCatalogPaths, () => {
  it('should walk up to the root locale', () => {
    expect(getCatalogPaths('/a.html', '/')).toStrictEqual(['/'])
    expect(getCatalogPaths('/foo/bar/a.html', '/')).toStrictEqual([
      '/foo/bar/',
      '/foo/',
      '/',
    ])
  })

  it('should stop at the locale directory', () => {
    expect(getCatalogPaths('/zh/a.html', '/zh/')).toStrictEqual(['/zh/'])
    expect(getCatalogPaths('/zh/foo/a.html', '/zh/')).toStrictEqual([
      '/zh/foo/',
      '/zh/',
    ])
  })

  it('should normalize a locale path without a trailing slash', () => {
    expect(getCatalogPaths('/zh/a.html', '/zh')).toStrictEqual(['/zh/'])
  })

  it('should normalize a locale path that core sanitizes', () => {
    expect(getCatalogPaths('/a_b/a.html', '/a%b/')).toStrictEqual(['/a_b/'])
    expect(getCatalogPaths('/a_b/foo/a.html', '/a%b/')).toStrictEqual([
      '/a_b/foo/',
      '/a_b/',
    ])
  })

  it('should normalize a non-ASCII locale path that core encodes', () => {
    expect(getCatalogPaths('/%E4%B8%AD/a.html', '/中/')).toStrictEqual([
      '/%E4%B8%AD/',
    ])
  })

  it('should not repeat the page itself', () => {
    expect(getCatalogPaths('/zh/', '/zh/')).toStrictEqual([])
    expect(getCatalogPaths('/zh/foo/', '/zh/')).toStrictEqual(['/zh/'])
  })

  it('should ignore a page outside of its locale', () => {
    expect(getCatalogPaths('/about/', '/zh/')).toStrictEqual([])
    expect(getCatalogPaths('/zh', '/zh/')).toStrictEqual([])
  })
})
