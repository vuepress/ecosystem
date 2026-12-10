import { describe, expect, it } from 'vitest'
import type { Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { PageTextOptions } from '../../src/node/page/text.js'
import { getPageText, getText } from '../../src/node/page/text.js'
import { emptyTheme } from '../__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(__dirname, '../__fixtures__/src'),
  theme: emptyTheme,
})

// oxlint-disable-next-line node/no-top-level-await
await app.init()

const getPagesText = (
  options: PageTextOptions = {},
): { pagePath: string; text: string }[] =>
  app.pages
    .filter((page) => page.path !== '/404.html')
    .map((page) => ({
      pagePath: page.path,
      text: getPageText(page, options),
    }))

describe(getPageText, () => {
  it('default', () => {
    const textData = getPagesText()

    textData.forEach(({ text, pagePath }) => {
      expect(text.length).toBeGreaterThan(0)
      expect(text).toMatchSnapshot(pagePath)
    })

    textData
      .filter(({ pagePath }) => pagePath === '/markdown.html')
      .forEach(({ text }) => {
        expect(text).not.toContain('console.log(foo(5))')
        expect(text).not.toContain('table text')
      })
  })

  it('singleLine', () => {
    const textData = getPagesText({ singleLine: true })

    textData.forEach(({ text, pagePath }) => {
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toContain('\n')
      expect(text).toMatchSnapshot(`pagePath: ${pagePath}`)
    })
  })

  it('removedTags', () => {
    // the text of the whole page is checked, so no length limit is applied
    const textData = getPagesText({
      length: Number.POSITIVE_INFINITY,
      removedTags: [],
    })

    textData.forEach(({ text, pagePath }) => {
      expect(text.length).toBeGreaterThan(0)
      expect(text).toMatchSnapshot(`pagePath: ${pagePath}`)
    })

    textData
      .filter(({ pagePath }) => pagePath === '/markdown.html')
      .forEach(({ text }) => {
        expect(text).toContain('Create a list')
        expect(text).toContain('Integer molestie lorem at massa')
        expect(text).toContain('console.log(foo(5))')
        expect(text).toContain('table text')
      })

    const textDataWithRemovedTags = getPagesText({
      length: Number.POSITIVE_INFINITY,
      removedTags: ['table', 'pre', 'ol', 'ul', 'dl'],
    })

    textDataWithRemovedTags.forEach(({ text, pagePath }) => {
      expect(text.length).toBeGreaterThan(0)
      expect(text).toMatchSnapshot(`pagePath: ${pagePath}`)
    })

    textDataWithRemovedTags
      .filter(({ pagePath }) => pagePath === '/markdown.html')
      .forEach(({ text }) => {
        expect(text).not.toContain('Create a list')
        expect(text).not.toContain('Integer molestie lorem at massa')
        expect(text).not.toContain('console.log(foo(5))')
        expect(text).not.toContain('table text')
      })
  })
})

describe(getText, () => {
  const createParagraphs = (count: number, size = 100): string =>
    `<p>${'a'.repeat(size)}</p>`.repeat(count)

  it('should remove custom tags', () => {
    expect(
      getText('<p>first</p><section>section</section><p>second</p>', {
        removedTags: ['section'],
      }),
    ).toBe('first\nsecond')
  })

  it('should replace the default removed tags with the custom list', () => {
    expect(
      getText('<p>first</p><pre><code>code</code></pre><p>second</p>', {
        removedTags: ['table'],
      }),
    ).toBe('first\ncode\nsecond')

    expect(
      getText('<p>first</p><pre><code>code</code></pre><p>second</p>'),
    ).toBe('first\nsecond')
  })

  it('stops when the accumulated text reaches the length', () => {
    // each paragraph is shorter than the length, the loop must stop
    // once the accumulated text reaches it
    expect(getText(createParagraphs(10), { length: 300 })).toBe(
      Array.from({ length: 3 }, () => 'a'.repeat(100)).join('\n'),
    )
  })

  it('keeps the whole text shorter than the length', () => {
    expect(getText(createParagraphs(2), { length: 300 })).toBe(
      Array.from({ length: 2 }, () => 'a'.repeat(100)).join('\n'),
    )
  })

  it('separates adjacent block elements without whitespace between them', () => {
    const html = '<h1>Title</h1><p>Content</p>'

    expect(getText(html, { length: Number.POSITIVE_INFINITY })).toBe(
      'Title\nContent',
    )
    expect(
      getText(html, { length: Number.POSITIVE_INFINITY, singleLine: true }),
    ).toBe('Title Content')
  })

  it('drops a table of contents with several classes', () => {
    expect(
      getText(
        '<div class="vp-toc table-of-contents"><p>toc text</p></div><p>content</p>',
        { length: Number.POSITIVE_INFINITY },
      ),
    ).toBe('content')
  })

  it('keeps a single element longer than the length', () => {
    expect(getText(createParagraphs(1, 500), { length: 300 })).toBe(
      'a'.repeat(500),
    )
  })

  it('stops at the length of the single-line text', () => {
    // the newlines are collapsed before the length is checked, otherwise
    // the loop stops while the single-line text is still too short
    const html = `<p>${'a'.repeat(50)}${'\n'.repeat(60)}</p>`.repeat(20)

    // the newlines collapse to one space, so six paragraphs are needed
    // before the single-line text reaches the length
    expect(getText(html, { length: 300, singleLine: true })).toBe(
      Array.from({ length: 6 }, () => 'a'.repeat(50)).join(' '),
    )
  })

  it('stops at the length of the trimmed text', () => {
    // the trailing spaces are trimmed before the length is checked,
    // otherwise the loop stops while the trimmed text is still too short
    const html = `<p>${'a'.repeat(50)}${' '.repeat(250)}</p>`.repeat(20)

    // the trailing spaces are trimmed, so the second paragraph is the one
    // that makes the trimmed text reach the length
    expect(getText(html, { length: 300 })).toBe(
      `${'a'.repeat(50)}${' '.repeat(250)}${'a'.repeat(50)}`,
    )
  })
})
