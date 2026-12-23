import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  getTestModuleFilePath,
  TEST_MODULES_DIR,
} from '../../src/node/moduleDir.js'

const INVALID_FILENAME_CHARACTER_PATTERN = /[<>:"|?*\p{Cc}]/u

const getRelativePath = (id: string): string =>
  path
    .relative(TEST_MODULES_DIR, getTestModuleFilePath(id))
    .split(path.sep)
    .join('/')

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
    const ids = ['CON', 'con.txt', 'NUL', 'COM1', 'lpt9']

    for (const id of ids) {
      const baseName = path.basename(getTestModuleFilePath(id))

      expect(baseName).not.toMatch(
        /^(?:CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])(?:\.|$)/iu,
      )
    }
  })
})
