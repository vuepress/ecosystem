import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, onTestFinished } from 'vitest'

import {
  getPackageManager,
  getPackageManagerBinary,
  getPackageManagerSetting,
  getSpawnCommand,
  getTypeofLockFile,
  getUpdateArgs,
} from '../src/utils/packageManager.js'

// Create a temporary directory that is removed after the current test
const createTempDir = (): string => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vp-update-package-manager-'))

  onTestFinished(() => rmSync(dir, { force: true, recursive: true }))

  return dir
}

const writePackageManager = (dir: string, packageManager: unknown): void => {
  writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ packageManager }),
  )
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

  it('should normalize Yarn Classic to yarn1', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'yarn@1.22.22')

    expect(getPackageManagerSetting(dir, false)).toBe('yarn1')
  })

  it('should keep Yarn Berry as yarn', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'yarn@4.0.0')

    expect(getPackageManagerSetting(dir, false)).toBe('yarn')
  })

  it('should ignore a crafted package manager value', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'npm; touch /tmp/vp-update-pwned@10.0.0')

    expect(getPackageManagerSetting(dir, false)).toBeNull()
  })

  it('should ignore an unknown package manager', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'deno@2.0.0')

    expect(getPackageManagerSetting(dir, false)).toBeNull()
  })

  it('should ignore a versionless yarn setting', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'yarn')

    expect(getPackageManagerSetting(dir, false)).toBeNull()
  })

  it('should let the lock file decide for a versionless yarn setting', () => {
    const dir = createTempDir()

    writePackageManager(dir, 'yarn')
    writeFileSync(path.join(dir, 'yarn.lock'), '# yarn lockfile v1\n')

    expect(getPackageManager(dir)).toBe('yarn1')
  })

  it('should ignore a non-string package manager value', () => {
    const dir = createTempDir()

    writePackageManager(dir, ['pnpm', '12.0.0'])

    expect(getPackageManagerSetting(dir, false)).toBeNull()
  })

  it('should keep searching the parents when the setting is invalid', () => {
    const root = createTempDir()
    const child = path.join(root, 'child')

    mkdirSync(child)

    writePackageManager(root, 'pnpm@12.0.0')
    writePackageManager(child, 'npm; echo pwned@10.0.0')

    expect(getPackageManagerSetting(child)).toBe('pnpm')
  })
})

describe(getTypeofLockFile, () => {
  it('should detect the binary lock file of Bun', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'bun.lockb'), '')

    expect(getTypeofLockFile(dir, false)).toBe('bun')
  })

  it('should detect the text lock file of Bun 1.2+', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'bun.lock'), '{}')

    expect(getTypeofLockFile(dir, false)).toBe('bun')
  })

  it('should prefer pnpm over a yarn classic lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'pnpm-lock.yaml'), "lockfileVersion: '9.0'\n")
    writeFileSync(path.join(dir, 'yarn.lock'), '# yarn lockfile v1\n')

    expect(getTypeofLockFile(dir, false)).toBe('pnpm')
  })

  it('should prefer npm over a yarn classic lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'package-lock.json'), '{}')
    writeFileSync(path.join(dir, 'yarn.lock'), '# yarn lockfile v1\n')

    expect(getTypeofLockFile(dir, false)).toBe('npm')
  })

  it('should prefer yarn berry over an npm lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'yarn.lock'), '__metadata:\n  version: 8\n')
    writeFileSync(path.join(dir, 'package-lock.json'), '{}')

    expect(getTypeofLockFile(dir, false)).toBe('yarn')
  })

  it('should prefer bun over an npm lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'bun.lock'), '{}')
    writeFileSync(path.join(dir, 'package-lock.json'), '{}')

    expect(getTypeofLockFile(dir, false)).toBe('bun')
  })

  it('should report a standalone yarn classic lock file as yarn1', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'yarn.lock'), '# yarn lockfile v1\n')

    expect(getTypeofLockFile(dir, false)).toBe('yarn1')
  })

  it('should assume yarn berry when yarn.lock cannot be read', () => {
    const dir = createTempDir()

    // A directory named yarn.lock makes readFileSync throw, like an unreadable
    // file does on every platform.
    mkdirSync(path.join(dir, 'yarn.lock'))
    writeFileSync(path.join(dir, 'package-lock.json'), '{}')

    expect(getTypeofLockFile(dir, false)).toBe('yarn')
  })
})

describe(getPackageManager, () => {
  it('should detect a Bun project from the text lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'bun.lock'), '{}')

    expect(getPackageManager(dir)).toBe('bun')
  })

  it('should prefer npm over a yarn classic lock file', () => {
    const dir = createTempDir()

    writeFileSync(path.join(dir, 'package-lock.json'), '{}')
    writeFileSync(path.join(dir, 'yarn.lock'), '# yarn lockfile v1\n')

    expect(getPackageManager(dir)).toBe('npm')
  })
})

describe(getPackageManagerBinary, () => {
  it('should run Yarn Classic with the yarn binary', () => {
    expect(getPackageManagerBinary('yarn1')).toBe('yarn')
  })

  it('should keep the package manager name as the binary', () => {
    expect(getPackageManagerBinary('yarn')).toBe('yarn')
    expect(getPackageManagerBinary('pnpm')).toBe('pnpm')
    expect(getPackageManagerBinary('npm')).toBe('npm')
    expect(getPackageManagerBinary('bun')).toBe('bun')
  })
})

describe(getSpawnCommand, () => {
  it('should pass the whole command to the Windows shell', () => {
    expect(getSpawnCommand('yarn1', ['install'], 'win32')).toStrictEqual({
      args: [],
      command: 'yarn install',
      shell: true,
    })
  })

  it('should pass the arguments as an array on other platforms', () => {
    expect(getSpawnCommand('yarn1', ['install'], 'linux')).toStrictEqual({
      args: ['install'],
      command: 'yarn',
      shell: false,
    })
  })
})

describe(getUpdateArgs, () => {
  it('should use the upgrade command for Yarn Classic', () => {
    expect(getUpdateArgs('yarn1')).toStrictEqual(['upgrade'])
  })

  it('should use the update command of the other package managers', () => {
    expect(getUpdateArgs('pnpm')).toStrictEqual(['update'])
    expect(getUpdateArgs('yarn')).toStrictEqual(['up'])
    expect(getUpdateArgs('bun')).toStrictEqual(['update'])
    expect(getUpdateArgs('npm')).toStrictEqual(['update'])
  })
})
