import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  getPackageManager,
  getPackageManagerSetting,
  getTypeofLockFile,
  isPackageManagerInstalled,
} from '../../src/node/packageManager.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the probe mock is reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock: vi.fn<() => { status?: number; stdout?: Buffer }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const __dirname = import.meta.dirname

const fixtures = path.resolve(__dirname, '../__fixtures__/package-manager')
const tempDirs: string[] = []

const createTempDir = (prefix: string): string => {
  const dir = mkdtempSync(path.join(tmpdir(), prefix))

  tempDirs.push(dir)

  return dir
}

describe(getPackageManagerSetting, () => {
  afterEach(() => {
    for (const dir of tempDirs.splice(0))
      rmSync(dir, { force: true, recursive: true })
  })

  it('should tell yarn classic apart from yarn berry', () => {
    expect(
      getPackageManagerSetting(
        path.resolve(fixtures, 'config/yarn-classic'),
        false,
      ),
    ).toBe('yarn1')
  })

  it('should keep yarn berry as yarn', () => {
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'config/yarn'), false),
    ).toBe('yarn')
  })

  it('should not let a deep lookup answer a shallow lookup', () => {
    expect(getPackageManagerSetting(path.resolve(fixtures, 'deep/child'))).toBe(
      'pnpm',
    )
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'deep/child'), false),
    ).toBeNull()
  })

  it('should cache a missing setting', () => {
    const dir = createTempDir('helper-pm-setting-')
    const configPath = path.join(dir, 'package.json')

    writeFileSync(configPath, '{}')

    expect(getPackageManagerSetting(dir, false)).toBeNull()

    writeFileSync(configPath, '{"packageManager":"pnpm@12.0.0"}')

    expect(getPackageManagerSetting(dir, false)).toBeNull()
  })

  it('should cache a missing setting in the parent directories', () => {
    const parent = createTempDir('helper-pm-deep-setting-')
    const child = path.join(parent, 'child')

    mkdirSync(child)

    expect(getPackageManagerSetting(child)).toBeNull()

    writeFileSync(
      path.join(parent, 'package.json'),
      '{"packageManager":"pnpm@12.0.0"}',
    )

    expect(getPackageManagerSetting(child)).toBeNull()
  })
})

describe(getTypeofLockFile, () => {
  afterEach(() => {
    for (const dir of tempDirs.splice(0))
      rmSync(dir, { force: true, recursive: true })
  })

  it('should treat a standalone yarn classic lock file as the last resort', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/yarn-classic'),
        false,
      ),
    ).toBe('yarn1')
  })

  it('should detect a yarn berry lock file', () => {
    expect(
      getTypeofLockFile(path.resolve(fixtures, 'lock-file/yarn'), false),
    ).toBe('yarn')
  })

  it('should prefer pnpm over a yarn classic lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/pnpm-classic-yarn'),
        false,
      ),
    ).toBe('pnpm')
  })

  it('should prefer npm over a yarn classic lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/npm-classic-yarn'),
        false,
      ),
    ).toBe('npm')
  })

  it('should prefer yarn berry over an npm lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/yarn-berry-npm'),
        false,
      ),
    ).toBe('yarn')
  })

  it('should prefer bun over an npm lock file', () => {
    expect(
      getTypeofLockFile(path.resolve(fixtures, 'lock-file/bun-npm'), false),
    ).toBe('bun')
  })

  it('should prefer bun over a yarn classic lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/bun-classic-yarn'),
        false,
      ),
    ).toBe('bun')
  })

  it('should prefer yarn berry over a bun lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/yarn-berry-bun'),
        false,
      ),
    ).toBe('yarn')
  })

  it('should not let a deep lock lookup answer a shallow lookup', () => {
    expect(getTypeofLockFile(path.resolve(fixtures, 'deep-lock/child'))).toBe(
      'pnpm',
    )
    expect(
      getTypeofLockFile(path.resolve(fixtures, 'deep-lock/child'), false),
    ).toBeNull()
  })

  it('should cache a missing lock file in the parent directories', () => {
    const parent = createTempDir('helper-pm-deep-lock-')
    const child = path.join(parent, 'child')

    mkdirSync(child)

    expect(getTypeofLockFile(child)).toBeNull()

    writeFileSync(path.join(parent, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n')

    expect(getTypeofLockFile(child)).toBeNull()
  })

  it('should cache a missing lock file', () => {
    const dir = createTempDir('helper-pm-lock-')

    expect(getTypeofLockFile(dir, false)).toBeNull()

    writeFileSync(path.join(dir, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n')

    expect(getTypeofLockFile(dir, false)).toBeNull()
  })
})

describe(isPackageManagerInstalled, () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should detect an installed yarn classic', async () => {
    // The positive result is cached at module level, so load the module again
    // for a clean state instead of relying on the test order.
    vi.resetModules()
    const { isPackageManagerInstalled: freshIsPackageManagerInstalled } =
      await import('../../src/node/packageManager.js')

    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: Buffer.from('1.22.22\n'),
    })

    expect(freshIsPackageManagerInstalled('yarn1')).toBe(true)
  })

  it('should not treat yarn berry as an installed yarn classic', async () => {
    vi.resetModules()
    const { isPackageManagerInstalled: freshIsPackageManagerInstalled } =
      await import('../../src/node/packageManager.js')

    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: Buffer.from('4.0.0\n'),
    })

    expect(freshIsPackageManagerInstalled('yarn1')).toBe(false)
  })
})

describe(getPackageManager, () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should prefer npm over a yarn classic lock file', () => {
    expect(
      getPackageManager(path.resolve(fixtures, 'lock-file/npm-classic-yarn')),
    ).toBe('npm')
  })

  it('should let the packageManager field win over the lock files', () => {
    const dir = path.resolve(fixtures, 'precedence/package-manager-field')

    expect(getPackageManagerSetting(dir, false)).toBe('pnpm')
    expect(getPackageManager(dir)).toBe('pnpm')
  })

  it('should detect a globally installed yarn classic', async () => {
    vi.resetModules()
    const { getPackageManager: freshGetPackageManager } =
      await import('../../src/node/packageManager.js')

    spawnSyncMock
      // pnpm is not installed
      .mockReturnValueOnce({ status: 1 })
      // the installed yarn is Yarn Classic
      .mockReturnValueOnce({ status: 0, stdout: Buffer.from('1.22.22\n') })

    expect(
      freshGetPackageManager('/tmp/helper-site/yarn-classic-fallback', false),
    ).toBe('yarn1')
    expect(spawnSyncMock).toHaveBeenCalledTimes(2)
  })
})
