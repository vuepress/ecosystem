import { describe, expect, it } from 'vitest'

import { getRelativePath } from '../../src/node/getRelativePath.js'

describe(getRelativePath, () => {
  it('should return the POSIX relative path of a relative path', () => {
    expect(getRelativePath('/docs', 'guide/alpha.md')).toBe('guide/alpha.md')
  })

  it('should return the POSIX relative path of an absolute path', () => {
    expect(getRelativePath('/docs', '/docs/guide/alpha.md')).toBe(
      'guide/alpha.md',
    )
  })

  it('should normalize Windows drive letters and separators', () => {
    expect(
      getRelativePath(String.raw`C:\docs`, String.raw`C:\docs\guide\alpha.md`),
    ).toBe('guide/alpha.md')
    expect(
      getRelativePath(String.raw`C:\docs`, String.raw`guide\alpha.md`),
    ).toBe('guide/alpha.md')
  })

  it('should keep the relative path that escapes the source directory', () => {
    expect(getRelativePath('/docs', '/other/alpha.md')).toBe(
      '../other/alpha.md',
    )
    expect(
      getRelativePath(String.raw`C:\docs`, String.raw`C:\other\alpha.md`),
    ).toBe('../other/alpha.md')
  })
})
