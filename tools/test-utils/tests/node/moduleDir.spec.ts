import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  getTestModuleFilePath,
  TEST_MODULES_DIR,
} from '../../src/node/moduleDir.js'

const INVALID_FILENAME_CHARACTER_PATTERN = /[<>:"|?*\p{Cc}]/u

const RESERVED_DEVICE_NAME_PATTERN =
  /^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³]|CONIN\$|CONOUT\$)$/iu

const getRelativePath = (id: string): string =>
  path
    .relative(TEST_MODULES_DIR, getTestModuleFilePath(id))
    .split(path.sep)
    .join('/')

const isReservedDeviceName = (fileName: string): boolean => {
  const [stem = ''] = fileName.split(/[.:]/u)

  return RESERVED_DEVICE_NAME_PATTERN.test(stem.replace(/ +$/u, ''))
}

describe(getTestModuleFilePath, () => {
  it('should keep the path of module ids without unsafe characters', () => {
    expect(getRelativePath('@internal/noticeOptions')).toBe(
      '@internal/noticeOptions.js',
    )
    expect(getRelativePath('@temp/revealjs/index.js')).toBe(
      '@temp/revealjs/index.js',
    )
    expect(getRelativePath('my-plugin/service')).toBe('my-plugin/service.js')
  })

  it('should map a virtual module id to a deterministic safe path', () => {
    const filePath = getTestModuleFilePath('virtual:my-data')
    const relativePath = path.relative(TEST_MODULES_DIR, filePath)

    expect(getTestModuleFilePath('virtual:my-data')).toBe(filePath)
    expect(filePath.endsWith('.js')).toBe(true)
    expect(relativePath).not.toContain(':')
    expect(path.isAbsolute(relativePath)).toBe(false)
    expect(relativePath.startsWith('..')).toBe(false)
  })

  it('should escape every Windows-illegal filename character', () => {
    const relativePath = getRelativePath(String.raw`virtual:a<b>c"d|e*f\g`)

    expect(path.isAbsolute(relativePath)).toBe(false)
    expect(relativePath).not.toMatch(INVALID_FILENAME_CHARACTER_PATTERN)
    expect(relativePath).not.toMatch(/[ .]$/u)
  })

  it('should encode every trailing dot and space in path segments', () => {
    expect(getRelativePath('trailing. /file')).toBe('trailing%2E%20/file.js')
    expect(getRelativePath('trailing...   /file')).toBe(
      'trailing%2E%2E%2E%20%20%20/file.js',
    )
    expect(getRelativePath('... /file')).toBe('%2E%2E%2E%20/file.js')
  })

  it('should not collide between module ids that differ by unsafe characters', () => {
    const ids = [
      'virtual:foo',
      'virtual/foo',
      'virtual_colon_foo',
      'virtual%3Afoo',
    ]
    const paths = ids.map((id) => getTestModuleFilePath(id))

    expect(new Set(paths).size).toBe(ids.length)
  })

  it('should not collide between empty path segments and literal NUL segments', () => {
    const emptySegmentPath = getRelativePath('a//b')
    const nulSegmentPath = getRelativePath('a/\0/b')

    expect(emptySegmentPath).not.toBe(nulSegmentPath)
    expect(emptySegmentPath.split('/')).not.toContain('')
    expect(emptySegmentPath).not.toContain('\0')
    expect(nulSegmentPath).not.toContain('\0')
    expect(getRelativePath('a///b')).not.toBe(emptySegmentPath)
    expect(getRelativePath('a/%2F/b')).not.toBe(emptySegmentPath)
  })

  it('should keep relative-looking module ids inside the temporary directory', () => {
    const ids = [
      '../../outside',
      'foo/../../outside',
      '..',
      '.',
      '/absolute/path',
      'foo//bar',
      'trailing/',
    ]

    for (const id of ids) {
      const relativePath = getRelativePath(id)

      expect(path.isAbsolute(relativePath)).toBe(false)
      expect(relativePath).not.toBe('..')
      expect(relativePath.split('/')).not.toContain('..')
      expect(relativePath.split('/')).not.toContain('.')
    }
  })

  it('should escape reserved Windows device names', () => {
    const ids = [
      'CON',
      'con.txt',
      'NUL',
      'COM1',
      'lpt9',
      'COM¹',
      'COM²',
      'COM³',
      'LPT¹',
      'LPT²',
      'LPT³',
      'COM¹.txt',
      'LPT².any',
      'CON .txt',
      'CON   .txt',
      'con .txt.js',
      'COM¹ .txt',
      'LPT³ .log',
      'LPT²  .any',
    ]

    for (const id of ids) {
      const baseName = path.basename(getTestModuleFilePath(id))

      expect(isReservedDeviceName(baseName)).toBe(false)
    }

    expect(getRelativePath('CON   .txt')).toBe('%CON   .txt.js')
  })
})
