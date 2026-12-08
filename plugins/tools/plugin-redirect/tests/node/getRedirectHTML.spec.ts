import { runInNewContext } from 'node:vm'

import { describe, expect, it, vi } from 'vitest'

import { getRedirectHTML } from '../../src/node/generate/getRedirectHTML.js'

const extractScript = (html: string): string =>
  /<script>(?<code>[\s\S]+?)<\/script>/iu.exec(html)!.groups!.code

const runScript = (html: string, hash = ''): string => {
  const replace = vi.fn<(target: string) => void>()

  runInNewContext(extractScript(html), {
    window: { location: { hash, replace } },
  })

  expect(replace).toHaveBeenCalledTimes(1)

  return replace.mock.calls[0][0]
}

describe('generated redirect HTML', () => {
  it('escapes the target in the refresh and canonical attributes', () => {
    const target = '/a"b<c>&d\'e'
    const html = getRedirectHTML(target)
    const escapedTarget = '/a&quot;b&lt;c&gt;&amp;d&#39;e'

    expect(html).toContain(`content="0; url=${escapedTarget}"`)
    expect(html).toContain(`href="${escapedTarget}"`)
    expect(html).not.toContain(`url=${target}`)
    expect(html).not.toContain(`href="${target}"`)
  })

  it('serializes the target in the script without breaking out of it', () => {
    const interpolation = ['`$', '{alert(1)}'].join('')
    const target = `/x.html?q=${interpolation}</script><script>alert(2)</script>`
    const html = getRedirectHTML(target)

    expect(html).not.toContain('</script><script>')
    expect(extractScript(html)).not.toContain('</script>')
    expect(runScript(html)).toBe(target)
  })

  it('escapes line and paragraph separators in the script', () => {
    const target = '/x.html?q=\u2028\u2029'
    const html = getRedirectHTML(target)

    expect(extractScript(html)).not.toContain('\u2028')
    expect(extractScript(html)).not.toContain('\u2029')
    expect(runScript(html)).toBe(target)
  })

  it('appends the visitor hash when the target has no hash', () => {
    expect(runScript(getRedirectHTML('/page.html'), '#section')).toBe(
      '/page.html#section',
    )
  })

  it('keeps the target hash instead of appending a second one', () => {
    expect(runScript(getRedirectHTML('/page.html#section'), '#anchor')).toBe(
      '/page.html#section',
    )
  })
})
