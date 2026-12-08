import { runInNewContext } from 'node:vm'

import { describe, expect, it, vi } from 'vitest'
import type { App, Page } from 'vuepress/core'

import { handleRedirectTo } from '../../src/node/handleRedirectTo.js'

const app = { siteData: { base: '/' } } as App

const getRedirectScript = (redirectTo: string): string => {
  const page = { frontmatter: { redirectTo } } as unknown as Page

  handleRedirectTo(page, app)

  const { head } = page.frontmatter

  expect(head).toHaveLength(1)

  const [tag, attrs, content] = head![0] as [
    string,
    Record<string, string>,
    string,
  ]

  expect(tag).toBe('script')
  expect(attrs).toStrictEqual({})

  return content
}

const runScript = (script: string, hash = ''): string => {
  const replace = vi.fn<(target: string) => void>()

  runInNewContext(script, {
    window: { location: { hash, replace } },
  })

  expect(replace).toHaveBeenCalledTimes(1)

  return replace.mock.calls[0][0]
}

const redirectTo = (target: string, hash = ''): string =>
  runScript(getRedirectScript(target), hash)

describe('redirectTo frontmatter', () => {
  it('appends the visitor hash when the target has no hash', () => {
    expect(redirectTo('/page.html', '#section')).toBe('/page.html#section')
  })

  it('keeps the target hash instead of appending a second one', () => {
    expect(redirectTo('/page.html#section', '#anchor')).toBe(
      '/page.html#section',
    )
  })

  it('keeps an external target untouched', () => {
    expect(redirectTo('https://example.com/foo')).toBe(
      'https://example.com/foo',
    )
    expect(redirectTo('https://example.com/foo?x=1#h')).toBe(
      'https://example.com/foo?x=1#h',
    )
    expect(redirectTo('//example.com/foo')).toBe('//example.com/foo')
    expect(redirectTo('https://example.com/foo', '#anchor')).toBe(
      'https://example.com/foo#anchor',
    )
  })

  it('does not append an extension after the hash of an internal path', () => {
    expect(redirectTo('/page#section')).toBe('/page.html#section')
    expect(redirectTo('#section')).toBe('#section')
  })

  it('serializes the target without breaking out of the script', () => {
    const interpolation = ['`$', '{alert(1)}'].join('')
    const target = `/x.html?q=${interpolation}</script><script>alert(2)</script>`
    const script = getRedirectScript(target)

    expect(script).not.toContain('</script>')
    expect(runScript(script)).toBe(target)
  })
})
