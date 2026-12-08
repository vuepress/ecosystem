import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { isPathInside } from '../../src/node/utils/isPathInside.js'

const { posix, win32 } = path

/**
 * The containment predicate of `isChildPath` from `vuepress/utils`
 *
 * `isChildPath` delegates to the `path` of the host, which only returns an
 * absolute path from `relative` on Windows, so its Windows behaviour is
 * reproduced with `path.win32` to be checkable on every host.
 *
 * `vuepress/utils` 中 `isChildPath` 的包含判断
 *
 * `isChildPath` 使用宿主平台的 `path`，只有 Windows 上的 `relative` 会返回绝对路径，因此用
 * `path.win32` 复现其 Windows 行为，以便在任何平台上检查。
 *
 * @param child - The path to check / 要检查的路径
 * @param parent - The directory that should contain the path / 应包含该路径的目录
 * @returns The result of the upstream predicate / 上游判断的结果
 */
const upstreamIsChildPath = (child: string, parent: string): boolean => {
  const childPath = win32.normalize(child)
  const parentPath = win32.normalize(parent)

  if (!win32.isAbsolute(childPath) || !win32.isAbsolute(parentPath))
    return false

  const relativePath = win32.relative(parentPath, childPath)

  return relativePath === '' || !relativePath.startsWith('..')
}

describe(isPathInside, () => {
  it('accepts a path inside the directory', () => {
    expect(isPathInside('/site/dist/old/index.html', '/site/dist', posix)).toBe(
      true,
    )
  })

  it('accepts a child name that starts with two dots', () => {
    expect(isPathInside('/site/dist/..foo', '/site/dist', posix)).toBe(true)
  })

  it('accepts the directory itself', () => {
    expect(isPathInside('/site/dist', '/site/dist', posix)).toBe(true)
  })

  it('accepts the directory itself with a trailing slash', () => {
    expect(isPathInside('/site/dist/', '/site/dist', posix)).toBe(true)
  })

  it('rejects a parent directory', () => {
    expect(isPathInside('/site', '/site/dist', posix)).toBe(false)
  })

  it('rejects a sibling with the same prefix', () => {
    expect(isPathInside('/site/dist-old/a.html', '/site/dist', posix)).toBe(
      false,
    )
  })

  it('rejects a path that escapes with a parent segment', () => {
    expect(
      isPathInside('/site/dist/../outside.html', '/site/dist', posix),
    ).toBe(false)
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

  it('accepts a Windows path with a different letter case', () => {
    expect(
      isPathInside(
        String.raw`C:\SITE\dist\old\index.html`,
        String.raw`c:\site\dist`,
        win32,
      ),
    ).toBe(true)
  })

  it('accepts the Windows directory itself', () => {
    expect(
      isPathInside('C:\\site\\dist\\', String.raw`C:\site\dist`, win32),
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

  it('rejects a Windows UNC path outside of a local directory', () => {
    expect(
      isPathInside(
        String.raw`\\server\share\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })

  it('accepts a Windows UNC path inside the same share', () => {
    expect(
      isPathInside(
        String.raw`\\server\share\dist\old\index.html`,
        String.raw`\\server\share\dist`,
        win32,
      ),
    ).toBe(true)
  })

  it('accepts a Windows long path inside the same namespace', () => {
    expect(
      isPathInside(
        String.raw`\\?\C:\site\dist\old\index.html`,
        String.raw`\\?\C:\site\dist`,
        win32,
      ),
    ).toBe(true)
  })

  it('rejects a Windows long path against a plain directory', () => {
    expect(
      isPathInside(
        String.raw`\\?\C:\site\dist\old\index.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })
})

describe('the upstream predicate that isPathInside replaces', () => {
  it('treats a path on another drive as a child', () => {
    expect(
      upstreamIsChildPath(
        String.raw`D:\outside.html`,
        String.raw`C:\site\dist`,
      ),
    ).toBe(true)
    expect(
      isPathInside(
        String.raw`D:\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })

  it('treats a UNC path as a child of a local directory', () => {
    expect(
      upstreamIsChildPath(
        String.raw`\\server\share\outside.html`,
        String.raw`C:\site\dist`,
      ),
    ).toBe(true)
    expect(
      isPathInside(
        String.raw`\\server\share\outside.html`,
        String.raw`C:\site\dist`,
        win32,
      ),
    ).toBe(false)
  })
})
