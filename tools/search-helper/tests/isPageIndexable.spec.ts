import { describe, expect, it } from 'vitest'
import type { Page } from 'vuepress/core'

import { isPageIndexable } from '../src/node/isPageIndexable.js'

const makePage = (
  pagePath: string,
  frontmatter: Record<string, unknown> = {},
): Page =>
  ({
    path: pagePath,
    pathLocale: '/',
    title: pagePath,
    frontmatter,
    data: {},
    contentRendered: '',
  }) as unknown as Page

describe(isPageIndexable, () => {
  it('should index a page without a filter or `search` option', () => {
    expect(isPageIndexable(makePage('/index.html'))).toBe(true)
  })

  it('should skip a page with `search: false`', () => {
    expect(isPageIndexable(makePage('/hidden.html', { search: false }))).toBe(
      false,
    )
  })

  it('should skip a page rejected by the filter', () => {
    expect(isPageIndexable(makePage('/filtered.html'), () => false)).toBe(false)
  })

  it('should index a page accepted by the filter', () => {
    const page = makePage('/kept.html')

    expect(isPageIndexable(page, (candidate) => candidate === page)).toBe(true)
  })

  it('should skip a page rejected by the filter even when `search` is true', () => {
    expect(
      isPageIndexable(
        makePage('/filtered.html', { search: true }),
        () => false,
      ),
    ).toBe(false)
  })
})
