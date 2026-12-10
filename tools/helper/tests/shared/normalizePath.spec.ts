import { describe, expect, it } from 'vitest'

import { normalizePath } from '../../src/shared/normalizePath.js'

describe(normalizePath, () => {
  it('should normalize path', () => {
    const testCases = [
      ['/', '/index.html'],
      ['/index', '/index.html'],
      ['/index.md', '/index.html'],
      ['/index.html', '/index.html'],
      ['/foo/', '/foo/index.html'],
      ['/foo/bar/', '/foo/bar/index.html'],
      ['/foo/bar/index', '/foo/bar/index.html'],
      ['/foo/bar/index.md', '/foo/bar/index.html'],
      ['/foo/bar/index.html', '/foo/bar/index.html'],
      ['/foo', '/foo.html'],
      ['/foo.md', '/foo.html'],
      ['/foo.html', '/foo.html'],
      ['/foo/bar', '/foo/bar.html'],
      ['/foo/bar.md', '/foo/bar.html'],
      ['/foo/bar.html', '/foo/bar.html'],
      ['/foo/bar/baz', '/foo/bar/baz.html'],
      ['/foo/bar/baz.md', '/foo/bar/baz.html'],
      ['/foo/bar/baz.html', '/foo/bar/baz.html'],
      ['README.md', 'index.html'],
      ['readme.md', 'index.html'],
      ['foo/README.md', 'foo/index.html'],
      ['https://example.com/', 'https://example.com/index.html'],
      ['https://example.com/index', 'https://example.com/index.html'],
      ['https://example.com/index.md', 'https://example.com/index.html'],
      ['https://example.com/index.html', 'https://example.com/index.html'],
      ['https://example.com/foo/', 'https://example.com/foo/index.html'],
      [
        'https://example.com/foo/bar/',
        'https://example.com/foo/bar/index.html',
      ],
      [
        'https://example.com/foo/bar/index',
        'https://example.com/foo/bar/index.html',
      ],
      [
        'https://example.com/foo/bar/index.md',
        'https://example.com/foo/bar/index.html',
      ],
      [
        'https://example.com/foo/bar/index.html',
        'https://example.com/foo/bar/index.html',
      ],
      ['https://example.com/foo', 'https://example.com/foo.html'],
      ['https://example.com/foo.md', 'https://example.com/foo.html'],
      ['https://example.com/foo.html', 'https://example.com/foo.html'],
      ['https://example.com/foo/bar', 'https://example.com/foo/bar.html'],
      ['https://example.com/foo/bar.md', 'https://example.com/foo/bar.html'],
      ['https://example.com/foo/bar.html', 'https://example.com/foo/bar.html'],
      [
        'https://example.com/foo/bar/baz',
        'https://example.com/foo/bar/baz.html',
      ],
      [
        'https://example.com/foo/bar/baz.md',
        'https://example.com/foo/bar/baz.html',
      ],
      [
        'https://example.com/foo/bar/baz.html',
        'https://example.com/foo/bar/baz.html',
      ],
    ]

    testCases.forEach(([input, output]) => {
      expect(normalizePath(input)).toBe(output)
    })
  })
})

describe('normalizePath with query and hash', () => {
  it('should keep query and hash of internal paths', () => {
    const testCases = [
      ['/foo?x=1', '/foo.html?x=1'],
      ['/foo?x=1#h', '/foo.html?x=1#h'],
      ['/foo/#h', '/foo/index.html#h'],
      ['/foo/README.md?x=1#h', '/foo/index.html?x=1#h'],
      ['README.md?x=1#h', 'index.html?x=1#h'],
      ['/foo/bar/index.md?x=1', '/foo/bar/index.html?x=1'],
      ['/a//b/', '/a//b/index.html'],
    ]

    testCases.forEach(([input, output]) => {
      expect(normalizePath(input)).toBe(output)
    })
  })

  it('should keep query and hash of absolute URLs', () => {
    const testCases = [
      ['https://example.com/a?x=1#h', 'https://example.com/a.html?x=1#h'],
      [
        'https://example.com/a/b/?x=1',
        'https://example.com/a/b/index.html?x=1',
      ],
      ['https://example.com/foo.md#h', 'https://example.com/foo.html#h'],
      [
        '//cdn.example.com/foo/?x=1#h',
        '//cdn.example.com/foo/index.html?x=1#h',
      ],
      ['https://example.com', 'https://example.com'],
      ['https://example.com?x=1', 'https://example.com?x=1'],
      ['//example.com', '//example.com'],
    ]

    testCases.forEach(([input, output]) => {
      expect(normalizePath(input)).toBe(output)
    })
  })

  it('should remove hash when requested', () => {
    const testCases = [
      ['/foo#h', true, '/foo.html'],
      ['/foo?x=1#h', true, '/foo.html?x=1'],
      ['/foo#h', false, '/foo.html#h'],
      ['https://example.com/a#h', true, 'https://example.com/a.html'],
    ] as const

    testCases.forEach(([input, removeHash, output]) => {
      expect(normalizePath(input, removeHash)).toBe(output)
    })
  })
})

describe('normalizePath without a pathname', () => {
  it('should keep input without a pathname as-is', () => {
    expect(normalizePath('')).toBe('')
    expect(normalizePath('//')).toBe('//')
  })
})
