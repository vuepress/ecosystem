import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { resolveTypeScriptPaths } from '../../src/node/resolveTypeScriptPaths.js'

describe(resolveTypeScriptPaths, () => {
  it('resolves the paths relative to baseUrl', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      writeFileSync(
        path.join(dir, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: { baseUrl: '.', paths: { '@/*': ['src/*'] } },
        }),
      )

      await expect(resolveTypeScriptPaths()).resolves.toStrictEqual({
        '@/*': [path.join(dir, 'src/*')],
      })
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('resolves the paths relative to the tsconfig directory when baseUrl is missing', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      writeFileSync(
        path.join(dir, 'tsconfig.json'),
        JSON.stringify({ compilerOptions: { paths: { '@/*': ['src/*'] } } }),
      )

      await expect(resolveTypeScriptPaths()).resolves.toStrictEqual({
        '@/*': [path.join(dir, 'src/*')],
      })
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('parses JSONC comments and trailing commas', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      writeFileSync(
        path.join(dir, 'tsconfig.json'),
        `{
          // A line comment and a block comment are both allowed in tsconfig
          /* https://example.com */
          "compilerOptions": {
            "baseUrl": ".",
            "paths": {
              "@/*": ["src/*"], // trailing comma below
            },
          },
        }`,
      )

      await expect(resolveTypeScriptPaths()).resolves.toStrictEqual({
        '@/*': [path.join(dir, 'src/*')],
      })
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('follows extends and resolves inherited paths against the base config', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      mkdirSync(path.join(dir, 'configs'))
      writeFileSync(
        path.join(dir, 'tsconfig.json'),
        JSON.stringify({ extends: './configs/tsconfig.base.json' }),
      )
      writeFileSync(
        path.join(dir, 'configs', 'tsconfig.base.json'),
        JSON.stringify({
          compilerOptions: {
            baseUrl: '../src',
            paths: { '@/*': ['*'] },
          },
        }),
      )

      await expect(resolveTypeScriptPaths()).resolves.toStrictEqual({
        '@/*': [path.join(dir, 'src', '*')],
      })
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('lets the inheriting tsconfig override inherited paths', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      writeFileSync(
        path.join(dir, 'tsconfig.base.json'),
        JSON.stringify({
          compilerOptions: {
            baseUrl: '.',
            paths: { '@/*': ['base/*'], '#shared/*': ['shared/*'] },
          },
        }),
      )
      writeFileSync(
        path.join(dir, 'tsconfig.json'),
        JSON.stringify({
          extends: './tsconfig.base.json',
          compilerOptions: { paths: { '@/*': ['own/*'] } },
        }),
      )

      await expect(resolveTypeScriptPaths()).resolves.toStrictEqual({
        '@/*': [path.join(dir, 'own/*')],
      })
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('returns null when there is no tsconfig', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      await expect(resolveTypeScriptPaths()).resolves.toBeNull()
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })

  it('returns null when the tsconfig is not valid json', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'twoslash-paths-'))
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)

    try {
      writeFileSync(path.join(dir, 'tsconfig.json'), '{ not json')

      await expect(resolveTypeScriptPaths()).resolves.toBeNull()
    } finally {
      cwd.mockRestore()
      rmSync(dir, { force: true, recursive: true })
    }
  })
})
