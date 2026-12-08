import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { isPathInside } from '../../src/node/utils/isPathInside.js'

const { win32 } = path

describe(isPathInside, () => {
  it('accepts a path inside the directory', () => {
    expect(isPathInside('/site/dist/old/index.html', '/site/dist')).toBe(true)
  })

  it('accepts a child name that starts with two dots', () => {
    expect(isPathInside('/site/dist/..foo', '/site/dist')).toBe(true)
  })

  it('rejects the directory itself', () => {
    expect(isPathInside('/site/dist', '/site/dist')).toBe(false)
  })

  it('rejects a parent directory', () => {
    expect(isPathInside('/site', '/site/dist')).toBe(false)
  })

  it('rejects a sibling with the same prefix', () => {
    expect(isPathInside('/site/dist-old/a.html', '/site/dist')).toBe(false)
  })

  it('rejects a path that escapes with a parent segment', () => {
    expect(isPathInside('/site/dist/../outside.html', '/site/dist')).toBe(false)
  })

  it('accepts a Windows path inside the directory', () => {
    expect(
      isPathInside(
        String.raw`C:\site\dist\old\index.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(true)
  })

  it('rejects a Windows path that escapes with a parent segment', () => {
    expect(
      isPathInside(
        String.raw`C:\site\dist\..\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })

  it('rejects a Windows path on another drive', () => {
    expect(
      isPathInside(
        String.raw`D:\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })

  it('rejects a Windows UNC path', () => {
    expect(
      isPathInside(
        String.raw`\\server\share\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })

  it('rejects a Windows namespace path', () => {
    expect(
      isPathInside(
        String.raw`\\?\C:\Windows\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })
})
