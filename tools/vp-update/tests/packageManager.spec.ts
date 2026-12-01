import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, onTestFinished } from 'vitest'

import { getPackageManagerSetting } from '../src/utils/packageManager.js'

// Create a temporary directory that is removed after the current test
const createTempDir = (): string => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vp-update-package-manager-'))

  onTestFinished(() => rmSync(dir, { force: true, recursive: true }))

  return dir
}

/**
 * Create a temporary project whose child directory has an empty package.json
 *
 * The parent directory declares `yarn@4.0.0`, so the child directory can only
 * find a package manager by searching its parents.
 *
 * @returns The root directory and the child directory of the project
 */
const createTempProject = (): { root: string; child: string } => {
  const root = createTempDir()
  const child = path.join(root, 'child')

  mkdirSync(child)

  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ packageManager: 'yarn@4.0.0' }),
  )
  writeFileSync(path.join(child, 'package.json'), '{}')

  return { child, root }
}

describe(getPackageManagerSetting, () => {
  it('should not search parent directories when deep is false', () => {
    // The result is cached per directory once it is found, so the shallow
    // lookup has to run before the deep one.
    const { child } = createTempProject()

    expect(getPackageManagerSetting(child, false)).toBeNull()
  })

  it('should find the package manager in the closest parent directory', () => {
    const { child, root } = createTempProject()

    expect(getPackageManagerSetting(child)).toBe('yarn')
    expect(getPackageManagerSetting(root)).toBe('yarn')
  })

  it('should skip an invalid package.json and keep searching the parents', () => {
    const root = createTempDir()
    const broken = path.join(root, 'broken')
    const child = path.join(broken, 'child')

    mkdirSync(child, { recursive: true })

    writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({ packageManager: 'yarn@4.0.0' }),
    )
    writeFileSync(path.join(broken, 'package.json'), '{ "packageManager": ')
    writeFileSync(path.join(child, 'package.json'), '{}')

    expect(getPackageManagerSetting(child)).toBe('yarn')
  })
})
