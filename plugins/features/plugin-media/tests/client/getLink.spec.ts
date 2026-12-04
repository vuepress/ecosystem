import { describe, expect, it } from 'vitest'

import { getLink } from '../../src/client/utils/getLink.js'

describe(getLink, () => {
  it('should keep an http link unchanged', () => {
    expect(getLink('https://example.com/a.png')).toBe(
      'https://example.com/a.png',
    )
  })

  it('should keep an absolute path', () => {
    expect(getLink('/images/a.png')).toBe('/images/a.png')
  })

  it('should keep a URL with a protocol unchanged', () => {
    expect(getLink('data:image/png;base64,AAAA')).toBe(
      'data:image/png;base64,AAAA',
    )
    expect(getLink('blob:https://example.com/1a2b3c')).toBe(
      'blob:https://example.com/1a2b3c',
    )
  })

  it('should resolve a relative path from the site root', () => {
    expect(getLink('images/a.png')).toBe('/images/a.png')
  })
})
