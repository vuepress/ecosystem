import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The declarations of the Node.js entry of the built package. These tests check
 * the published files, so they need `dist/`, which is created by `pnpm run
 * bundle`. They are skipped when the package has not been built, so that the
 * unit tests still run in a fresh checkout, while CI (which builds before
 * running the tests) always runs them.
 */
const distTypes = path.resolve(
  import.meta.dirname,
  '../../dist/node/index.d.ts',
)
const packageJson = path.resolve(import.meta.dirname, '../../package.json')

const isBuilt = existsSync(distTypes)

interface PackageManifest {
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

/**
 * Get the modules referenced by import and export declarations
 *
 * 获取导入和导出声明所引用的模块
 *
 * @param types - The content of the declaration file / 声明文件内容
 * @returns The referenced module names / 引用的模块名称
 */
const getImportedModules = (types: string): string[] =>
  [...types.matchAll(/(?:from\s+|import\s*\(\s*)["'](?<module>[^"']+)["']/gu)]
    .map((match) => match.groups?.module)
    .filter((name): name is string => name !== undefined)

describe.skipIf(!isBuilt)('published declarations', () => {
  const types = isBuilt ? readFileSync(distTypes, 'utf8') : ''
  const manifest = JSON.parse(
    readFileSync(packageJson, 'utf8'),
  ) as PackageManifest
  const optionalPeers = Object.entries(manifest.peerDependenciesMeta ?? {})
    .filter(([, meta]) => meta.optional)
    .map(([name]) => name)

  it('should not import optional peer dependencies', () => {
    expect(optionalPeers.length).toBeGreaterThan(0)

    expect(
      getImportedModules(types).filter((name) => optionalPeers.includes(name)),
    ).toStrictEqual([])
  })

  it('should not import the root vuepress package', () => {
    expect(getImportedModules(types)).not.toContain('vuepress')
    expect(getImportedModules(types)).toContain('vuepress/core')
  })
})
