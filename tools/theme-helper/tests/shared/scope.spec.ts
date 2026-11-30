import { describe, expect, it } from 'vitest'

import {
  isScopedLink,
  resolveDirectoryScope,
  resolveGroupScope,
  resolvePrefix,
  resolveScopedLink,
} from '../../src/shared/scope.js'

describe(isScopedLink, () => {
  it('should keep absolute, external, protocol, hash and query links', () => {
    expect(isScopedLink('/guide/')).toBe(true)
    expect(isScopedLink('//example.com/guide')).toBe(true)
    expect(isScopedLink('https://example.com/guide')).toBe(true)
    expect(isScopedLink('mailto:foo@example.com')).toBe(true)
    expect(isScopedLink('#install')).toBe(true)
    expect(isScopedLink('?page=2')).toBe(true)
  })

  it('should scope relative links', () => {
    expect(isScopedLink('foo.md')).toBe(false)
    expect(isScopedLink('')).toBe(false)
  })
})

describe(resolveScopedLink, () => {
  it('should place a relative link inside the scope', () => {
    expect(resolveScopedLink('foo.md', '/guide/')).toBe('/guide/foo.md')
    expect(resolveScopedLink('foo.md', '/guide')).toBe('/guide/foo.md')
  })

  it('should resolve an empty link to the scope itself', () => {
    expect(resolveScopedLink('', '/guide')).toBe('/guide/')
  })

  it('should keep the links that need no scope', () => {
    expect(resolveScopedLink('/foo.md', '/guide/')).toBe('/foo.md')
    expect(resolveScopedLink('https://example.com', '/guide/')).toBe(
      'https://example.com',
    )
    expect(resolveScopedLink('#install', '/guide/')).toBe('#install')
    expect(resolveScopedLink('?page=2', '/guide/')).toBe('?page=2')
  })
})

describe(resolvePrefix, () => {
  it('should accept the argument order of the classic `prefix` option', () => {
    expect(resolvePrefix('/guide/', 'foo.md')).toBe('/guide/foo.md')
    expect(resolvePrefix()).toBe('/')
    expect(resolvePrefix('/guide/')).toBe('/guide/')
  })
})

describe(resolveDirectoryScope, () => {
  it('should normalize a directory to a scope with both slashes', () => {
    expect(resolveDirectoryScope('guide')).toBe('/guide/')
    expect(resolveDirectoryScope('/guide')).toBe('/guide/')
    expect(resolveDirectoryScope('/guide/')).toBe('/guide/')
  })
})

describe(resolveGroupScope, () => {
  it('should resolve a relative base inside the parent scope', () => {
    expect(resolveGroupScope('api/', '/guide/')).toBe('/guide/api/')
    expect(resolveGroupScope('api', '/guide/')).toBe('/guide/api/')
  })

  it('should keep an absolute base', () => {
    expect(resolveGroupScope('/api/', '/guide/')).toBe('/api/')
  })

  it('should fall back to the parent scope without a base', () => {
    expect(resolveGroupScope(undefined, '/guide/')).toBe('/guide/')
    expect(resolveGroupScope('', '/guide/')).toBe('/guide/')
  })
})
