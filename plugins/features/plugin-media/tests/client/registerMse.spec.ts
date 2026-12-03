import { describe, expect, it } from 'vitest'

import { getTypeByUrl } from '../../src/client/utils/registerMse.js'

describe(getTypeByUrl, () => {
  it('should get the extension of a plain URL', () => {
    expect(getTypeByUrl('/media/a.mp4')).toBe('mp4')
    expect(getTypeByUrl('https://example.com/a.m3u8')).toBe('m3u8')
  })

  it('should ignore the query string', () => {
    expect(getTypeByUrl('/media/a.mp4?token=abc')).toBe('mp4')
    expect(
      getTypeByUrl('https://example.com/a.m3u8?signature=abc&expires=1'),
    ).toBe('m3u8')
    expect(getTypeByUrl('/media/a.mp4?token=a.b')).toBe('mp4')
  })

  it('should ignore the hash', () => {
    expect(getTypeByUrl('/media/a.mp4#t=10')).toBe('mp4')
    expect(getTypeByUrl('/media/a.mp4?token=abc#t=10')).toBe('mp4')
    expect(getTypeByUrl('/media/a.mp4#t=1.5')).toBe('mp4')
  })
})
