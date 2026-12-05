import { describe, expect, it } from 'vitest'

import { tryDecodeURI, tryDecodeURIComponent } from '../../src/shared/decode.js'

describe(tryDecodeURI, () => {
  it('should decode a percent-encoded path', () => {
    expect(tryDecodeURI('/zh/%E6%8C%87%E5%8D%97/')).toBe('/zh/指南/')
  })

  it('should keep an empty string as is', () => {
    expect(tryDecodeURI('')).toBe('')
  })

  it('should keep the reserved characters encoded', () => {
    // a whole URI keeps the reserved characters of a path segment encoded
    expect(tryDecodeURI('/a%2Fb')).toBe('/a%2Fb')
    expect(tryDecodeURI('/a%23b')).toBe('/a%23b')
    expect(tryDecodeURI('/a%3Fb')).toBe('/a%3Fb')
  })

  it('should decode the escaped percent sign', () => {
    expect(tryDecodeURI('/100%25/')).toBe('/100%/')
  })

  it('should keep the value when the escape is malformed', () => {
    // a bare `%` and an invalid escape must not throw
    expect(tryDecodeURI('/100%/')).toBe('/100%/')
    expect(tryDecodeURI('/%zz/')).toBe('/%zz/')
  })
})

describe(tryDecodeURIComponent, () => {
  it('should decode a percent-encoded value', () => {
    expect(tryDecodeURIComponent('%E6%8C%87%E5%8D%97')).toBe('指南')
  })

  it('should keep an empty string as is', () => {
    expect(tryDecodeURIComponent('')).toBe('')
  })

  it('should decode the reserved characters of a component', () => {
    // unlike `tryDecodeURI`, a component is allowed to contain them
    expect(tryDecodeURIComponent('a%2Fb')).toBe('a/b')
    expect(tryDecodeURIComponent('a%23b')).toBe('a#b')
    expect(tryDecodeURIComponent('a%3Fb')).toBe('a?b')
  })

  it('should decode the escaped percent sign', () => {
    expect(tryDecodeURIComponent('%25')).toBe('%')
  })

  it('should keep the value when the escape is malformed', () => {
    expect(tryDecodeURIComponent('100%')).toBe('100%')
    expect(tryDecodeURIComponent('%zz')).toBe('%zz')
  })
})
