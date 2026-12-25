import { createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'
import type { Markdown } from 'vuepress/markdown'

import { highlightCache } from '../../src/node/highlightCache.js'

// The attributes are a string in markdown-it, but the cache wraps whatever the
// highlighter receives, so they are typed as unknown here.
type Highlight = (code: string, lang: string, attrs: unknown) => string

// The cache lives at module scope, so every test uses its own arguments to
// avoid sharing an entry with another test.
const setupHighlightCache = (highlight: Highlight): Markdown => {
  const md = createTestMarkdown()

  md.options.highlight = highlight
  highlightCache(md, { env: { isDev: true } } as App)

  return md
}

const runHighlight = (md: Markdown, ...args: Parameters<Highlight>): string =>
  (md.options.highlight as Highlight)(...args)

describe(highlightCache, () => {
  it('should not collide when the argument boundaries differ', () => {
    const spy = vi.fn<Highlight>((code) => `<pre>${code}</pre>`)
    const md = setupHighlightCache(spy)

    expect(runHighlight(md, 'a', 'bc', '')).toBe('<pre>a</pre>')
    // `['a', 'bc', '']` and `['ab', 'c', '']` concatenate to the same string
    expect(runHighlight(md, 'ab', 'c', '')).toBe('<pre>ab</pre>')
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('should cache an empty highlight result', () => {
    const spy = vi.fn<Highlight>(() => '')
    const md = setupHighlightCache(spy)

    expect(runHighlight(md, 'empty', 'ts', '')).toBe('')
    expect(runHighlight(md, 'empty', 'ts', '')).toBe('')
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('should reuse the result of the same arguments', () => {
    const spy = vi.fn<Highlight>((code) => `<pre>${code}</pre>`)
    const md = setupHighlightCache(spy)

    expect(runHighlight(md, 'same', 'ts', '')).toBe('<pre>same</pre>')
    expect(runHighlight(md, 'same', 'ts', '')).toBe('<pre>same</pre>')
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('should not collide when the attribute values differ', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)

    runHighlight(md, 'values', 'ts', { lang: 'ts', meta: 'a' })
    runHighlight(md, 'values', 'ts', { lang: 'ts', meta: 'b' })

    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('should keep the key stable regardless of the attribute key order', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)

    runHighlight(md, 'order', 'ts', { lang: 'ts', meta: 'a' })
    runHighlight(md, 'order', 'ts', { meta: 'a', lang: 'ts' })

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('should keep the key stable regardless of the nested attribute key order', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)

    runHighlight(md, 'nested', 'ts', {
      outer: { a: 1, b: 2 },
      list: [{ x: 1, y: 2 }],
    })
    runHighlight(md, 'nested', 'ts', {
      list: [{ y: 2, x: 1 }],
      outer: { b: 2, a: 1 },
    })

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('should not fail when an attribute is a BigInt', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)

    expect(() => runHighlight(md, 'bigint', 'ts', 1n)).not.toThrow()
    expect(runHighlight(md, 'bigint', 'ts', 1n)).toBe('<pre>highlighted</pre>')
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('should not fail when an attribute is circular', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)
    const attrs: Record<string, unknown> = {}

    attrs.self = attrs

    expect(() => runHighlight(md, 'circular', 'ts', attrs)).not.toThrow()
    expect(runHighlight(md, 'circular', 'ts', attrs)).toBe(
      '<pre>highlighted</pre>',
    )
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('should treat the attribute array as ordered', () => {
    const spy = vi.fn<Highlight>(() => '<pre>highlighted</pre>')
    const md = setupHighlightCache(spy)

    runHighlight(md, 'array', 'ts', ['a', 'b'])
    runHighlight(md, 'array', 'ts', ['b', 'a'])

    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('should keep the results of a page with many code blocks', () => {
    const spy = vi.fn<Highlight>((code) => `<pre>${code}</pre>`)
    const md = setupHighlightCache(spy)
    // A long page can contain more code blocks than the cache used to hold,
    // and re-highlighting them on every render is what the cache prevents.
    const codes = Array.from({ length: 100 }, (_, index) => `block ${index}`)

    const firstPass = codes.map((code) => runHighlight(md, code, 'ts', ''))

    expect(firstPass).toStrictEqual(codes.map((code) => `<pre>${code}</pre>`))

    const secondPass = codes.map((code) => runHighlight(md, code, 'ts', ''))

    expect(secondPass).toStrictEqual(firstPass)
    expect(spy).toHaveBeenCalledTimes(codes.length)
  })
})
