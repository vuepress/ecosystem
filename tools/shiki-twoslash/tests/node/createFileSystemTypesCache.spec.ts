import {
  existsSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { TwoslashExecuteOptions, TwoslashReturn } from 'twoslash'
import { describe, expect, it } from 'vitest'

import { createFileSystemTypesCache } from '../../src/node/createFileSystemTypesCache.js'

describe(createFileSystemTypesCache, () => {
  it('returns null before anything is written', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))

    try {
      const cache = createFileSystemTypesCache({ dir })

      cache.init?.()

      expect(cache.read('const a = 1')).toBeNull()
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('creates the cache directory on init', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))
    const nested = path.join(dir, 'nested', 'cache')

    try {
      createFileSystemTypesCache({ dir: nested }).init?.()

      expect(existsSync(nested)).toBe(true)
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('reads back what was written for the same code', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))
    const data = { code: 'const a = 1', nodes: [] } as unknown as TwoslashReturn

    try {
      const cache = createFileSystemTypesCache({ dir })

      cache.write?.('const a = 1', data)

      expect(cache.read('const a = 1')).toStrictEqual(data)
      expect(cache.read('const b = 2')).toBeNull()
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('keys the cache by language', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))
    const data = { code: 'const a = 1', nodes: [] } as unknown as TwoslashReturn

    try {
      const cache = createFileSystemTypesCache({ dir })

      cache.init?.()
      cache.write?.('const a = 1', data, 'ts')

      expect(cache.read('const a = 1', 'ts')).toStrictEqual(data)
      expect(cache.read('const a = 1', 'tsx')).toBeNull()
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('keys the cache by twoslash execute options', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))
    const data = { code: 'const a = 1', nodes: [] } as unknown as TwoslashReturn
    const options = {
      compilerOptions: { strict: true },
    } as unknown as TwoslashExecuteOptions

    try {
      const cache = createFileSystemTypesCache({ dir })

      cache.init?.()
      cache.write?.('const a = 1', data, 'ts', options)

      expect(cache.read('const a = 1', 'ts', options)).toStrictEqual(data)
      expect(
        cache.read('const a = 1', 'ts', { compilerOptions: {} }),
      ).toBeNull()
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('returns null for a corrupted cache entry instead of throwing', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-cache-'))
    const data = { code: 'const a = 1', nodes: [] } as unknown as TwoslashReturn

    try {
      const cache = createFileSystemTypesCache({ dir })

      cache.init?.()
      cache.write?.('const a = 1', data)

      const [cacheFile = ''] = readdirSync(dir)

      expect(cacheFile).not.toBe('')

      writeFileSync(path.join(dir, cacheFile), '{"code":', 'utf-8')

      expect(cache.read('const a = 1')).toBeNull()
    } finally {
      rmSync(dir, { force: true, recursive: true })
    }
  })
})
