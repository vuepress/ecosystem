import { describe, expect, it, vi } from 'vitest'

import type { EditLink } from '../../src/shared/editLink.js'
import { resolveEditLinkUrl } from '../../src/shared/editLink.js'

describe(resolveEditLinkUrl, () => {
  it('should replace the path of a string pattern', () => {
    expect(
      resolveEditLinkUrl({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/:path',
        pageData: {},
        filePathRelative: 'guide/index.md',
      }),
    ).toBe(
      'https://github.com/vuepress/ecosystem/edit/main/docs/guide/index.md',
    )
  })

  it('should keep an unresolved placeholder of a string pattern untouched', () => {
    expect(
      resolveEditLinkUrl({
        pattern: 'https://github.com/:owner/:repo/edit/main/:path',
        pageData: {},
        filePathRelative: 'guide/index.md',
      }),
    ).toBe('https://github.com/:owner/:repo/edit/main/guide/index.md')
  })

  it('should pass the page data to a function pattern', () => {
    type Pattern = (page: { filePathRelative: string }) => string

    const pattern = vi.fn<Pattern>(
      (page) => `https://example.com/edit/${page.filePathRelative}`,
    )

    expect(
      resolveEditLinkUrl({
        pattern,
        pageData: { filePathRelative: 'guide/index.md' },
        filePathRelative: 'guide/index.md',
      }),
    ).toBe('https://example.com/edit/guide/index.md')
    expect(pattern).toHaveBeenCalledWith({ filePathRelative: 'guide/index.md' })
  })

  it('should return null when a function pattern returns an empty link', () => {
    expect(
      resolveEditLinkUrl({
        pattern: () => '',
        pageData: {},
        filePathRelative: 'guide/index.md',
      }),
    ).toBeNull()
  })

  it('should resolve the pattern of the documentation repository', () => {
    expect(
      resolveEditLinkUrl({
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'vuepress/ecosystem',
        docsBranch: 'next',
        docsDir: 'docs',
      }),
    ).toBe(
      'https://github.com/vuepress/ecosystem/edit/next/docs/guide/index.md',
    )
  })

  it('should replace the repository placeholders with the documentation repository', () => {
    expect(
      resolveEditLinkUrl({
        pattern: ':repo/edit/:branch/:path',
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'https://gitlab.com/vuepress/ecosystem',
        docsBranch: 'next',
        docsDir: 'docs',
      }),
    ).toBe(
      'https://gitlab.com/vuepress/ecosystem/edit/next/docs/guide/index.md',
    )
  })

  it('should normalize the trailing slash of the documentation repository', () => {
    expect(
      resolveEditLinkUrl({
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'https://github.com/vuepress/ecosystem/',
      }),
    ).toBe('https://github.com/vuepress/ecosystem/edit/main/guide/index.md')
    expect(
      resolveEditLinkUrl({
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'vuepress/ecosystem/',
      }),
    ).toBe('https://github.com/vuepress/ecosystem/edit/main/guide/index.md')
  })

  it('should fall back to the repository default for an empty pattern', () => {
    expect(
      resolveEditLinkUrl({
        pattern: '',
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'vuepress/ecosystem',
      }),
    ).toBe('https://github.com/vuepress/ecosystem/edit/main/guide/index.md')
  })

  it('should accept a function pattern typed with the page data', () => {
    const editLink: EditLink<{ filePathRelative: string | null }> = {
      pattern: (page) => `https://example.com/edit/${page.filePathRelative}`,
      text: 'Edit this page',
    }

    expect(
      resolveEditLinkUrl({
        pattern: editLink.pattern,
        pageData: { filePathRelative: 'guide/index.md' },
        filePathRelative: 'guide/index.md',
      }),
    ).toBe('https://example.com/edit/guide/index.md')
  })

  it('should return null when the link can not be resolved', () => {
    expect(
      resolveEditLinkUrl({
        pattern: 'https://example.com/edit/:path',
        pageData: {},
        filePathRelative: null,
      }),
    ).toBeNull()
    expect(
      resolveEditLinkUrl({ pageData: {}, filePathRelative: 'guide/index.md' }),
    ).toBeNull()
    expect(
      resolveEditLinkUrl({
        pageData: {},
        filePathRelative: 'guide/index.md',
        docsRepo: 'https://example.com/vuepress',
      }),
    ).toBeNull()
  })
})
