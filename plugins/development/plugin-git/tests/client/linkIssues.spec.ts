import { describe, expect, it } from 'vitest'

import { linkIssues } from '../../src/client/utils/index.js'

const resolveUrl = (issue: string): string =>
  `https://github.com/vuepress/ecosystem/issues/${issue}`

describe('link issues', () => {
  it('should link an issue reference in a text node', () => {
    expect(linkIssues('fix: close #123', resolveUrl)).toBe(
      'fix: close <a href="https://github.com/vuepress/ecosystem/issues/123" target="_blank" rel="noopener noreferrer">#123</a>',
    )
  })

  it('should link every issue reference of a text node', () => {
    expect(linkIssues('close #1, see #22', resolveUrl)).toBe(
      'close <a href="https://github.com/vuepress/ecosystem/issues/1" target="_blank" rel="noopener noreferrer">#1</a>, see <a href="https://github.com/vuepress/ecosystem/issues/22" target="_blank" rel="noopener noreferrer">#22</a>',
    )
  })

  it('should leave the url and the text of an existing link untouched', () => {
    const html = '<a href="https://example.com/page#123">#123</a>, see #456'

    expect(linkIssues(html, resolveUrl)).toBe(
      '<a href="https://example.com/page#123">#123</a>, see <a href="https://github.com/vuepress/ecosystem/issues/456" target="_blank" rel="noopener noreferrer">#456</a>',
    )
  })

  it('should separate a link from the text that follows its closing tag', () => {
    const html = '<a href="https://example.com">#1</a>#2'

    expect(linkIssues(html, resolveUrl)).toBe(
      '<a href="https://example.com">#1</a><a href="https://github.com/vuepress/ecosystem/issues/2" target="_blank" rel="noopener noreferrer">#2</a>',
    )
  })

  it('should keep a link whose attribute contains a greater-than sign', () => {
    const html = '<a href="https://example.com/?a=b>c">x</a> #9'

    expect(linkIssues(html, resolveUrl)).toBe(
      '<a href="https://example.com/?a=b>c">x</a> <a href="https://github.com/vuepress/ecosystem/issues/9" target="_blank" rel="noopener noreferrer">#9</a>',
    )
  })

  it('should keep the markup of a message without issue reference', () => {
    const html = '<strong>chore</strong>: release <code>1.0.0</code>'

    expect(linkIssues(html, resolveUrl)).toBe(html)
  })

  it('should not link an issue reference inside inline code', () => {
    const html = 'revert <code>#123</code>, see #456'

    expect(linkIssues(html, resolveUrl)).toBe(
      'revert <code>#123</code>, see <a href="https://github.com/vuepress/ecosystem/issues/456" target="_blank" rel="noopener noreferrer">#456</a>',
    )
  })

  it('should not read the digits of a numeric character reference as an issue', () => {
    const html = 'fix Tom&#39;s bug, see #12'

    expect(linkIssues(html, resolveUrl)).toBe(
      'fix Tom&#39;s bug, see <a href="https://github.com/vuepress/ecosystem/issues/12" target="_blank" rel="noopener noreferrer">#12</a>',
    )
  })

  it('should keep a message whose only hashes are character references', () => {
    const html = '&#39; &#123; &#x27; &amp;'

    expect(linkIssues(html, resolveUrl)).toBe(html)
  })
})
