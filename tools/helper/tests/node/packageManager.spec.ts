import { describe, expect, it } from 'vitest'
import { path } from 'vuepress/utils'

import {
  getPackageManager,
  getPackageManagerSetting,
  getTypeofLockFile,
  isPackageManagerInstalled,
} from '../../src/node/utils/packageManager.js'

const __dirname = import.meta.dirname

const fixtures = path.resolve(__dirname, '../__fixtures__/package-manager')

describe(isPackageManagerInstalled, () => {
  it('should check existing package managers', () => {
    expect(isPackageManagerInstalled('npm')).toBe(true)
    expect(isPackageManagerInstalled('pnpm')).toBe(true)
  })
})

describe(getPackageManagerSetting, () => {
  it('should be npm', () => {
    expect(getPackageManagerSetting(path.resolve(fixtures, 'config/npm'))).toBe(
      'npm',
    )
  })

  it('should be yarn', () => {
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'config/yarn')),
    ).toBe('yarn')
  })

  it('should be yarn for yarn classic', () => {
    expect(
      getPackageManagerSetting(
        path.resolve(fixtures, 'config/yarn-classic'),
        false,
      ),
    ).toBe('yarn')
  })

  it('should be pnpm', () => {
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'config/pnpm')),
    ).toBe('pnpm')
  })

  it('should ignore a crafted package manager value', () => {
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'config/invalid'), false),
    ).toBeNull()
  })

  it('should ignore a versionless yarn package manager value', () => {
    expect(
      getPackageManagerSetting(
        path.resolve(fixtures, 'config/yarn-versionless'),
        false,
      ),
    ).toBeNull()
  })

  it('should ignore a non-string package manager value', () => {
    expect(
      getPackageManagerSetting(
        path.resolve(fixtures, 'config/invalid-type'),
        false,
      ),
    ).toBeNull()
  })

  it('should keep searching the parents when the setting is invalid', () => {
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'invalid-deep/child')),
    ).toBe('pnpm')
  })

  it('should not search parent directories when deep is false', () => {
    // The result is cached per directory once it is found, so the shallow
    // lookup has to run before the deep one.
    expect(
      getPackageManagerSetting(path.resolve(fixtures, 'deep/child'), false),
    ).toBeNull()
  })

  it('should find the package manager in the closest parent directory', () => {
    expect(getPackageManagerSetting(path.resolve(fixtures, 'deep/child'))).toBe(
      'pnpm',
    )
    expect(getPackageManagerSetting(path.resolve(fixtures, 'deep'))).toBe(
      'pnpm',
    )
  })
})

describe(getTypeofLockFile, () => {
  it('should be npm', () => {
    expect(getTypeofLockFile(path.resolve(fixtures, 'lock-file/npm'))).toBe(
      'npm',
    )
  })

  it('should be yarn', () => {
    expect(getTypeofLockFile(path.resolve(fixtures, 'lock-file/yarn'))).toBe(
      'yarn',
    )
  })

  it('should be yarn for the yarn classic lock file', () => {
    expect(
      getTypeofLockFile(
        path.resolve(fixtures, 'lock-file/yarn-classic'),
        false,
      ),
    ).toBe('yarn')
  })

  it('should be pnpm', () => {
    expect(getTypeofLockFile(path.resolve(fixtures, 'lock-file/pnpm'))).toBe(
      'pnpm',
    )
  })

  it('should be bun with the text lock file', () => {
    expect(
      getTypeofLockFile(path.resolve(fixtures, 'lock-file/bun-text')),
    ).toBe('bun')
  })

  it('should be bun with the binary lock file', () => {
    expect(
      getTypeofLockFile(path.resolve(fixtures, 'lock-file/bun-binary')),
    ).toBe('bun')
  })
})

describe(getPackageManager, () => {
  it('should be npm', () => {
    expect(getPackageManager(path.resolve(fixtures, 'config/npm'))).toBe('npm')
    expect(getPackageManager(path.resolve(fixtures, 'lock-file/npm'))).toBe(
      'npm',
    )
  })

  it('should be yarn', () => {
    expect(getPackageManager(path.resolve(fixtures, 'config/yarn'))).toBe(
      'yarn',
    )
    expect(getPackageManager(path.resolve(fixtures, 'lock-file/yarn'))).toBe(
      'yarn',
    )
  })

  it('should be yarn for a yarn classic project', () => {
    expect(
      getPackageManager(path.resolve(fixtures, 'config/yarn-classic')),
    ).toBe('yarn')
    expect(
      getPackageManager(path.resolve(fixtures, 'lock-file/yarn-classic')),
    ).toBe('yarn')
  })

  it('should be pnpm', () => {
    expect(getPackageManager(path.resolve(fixtures, 'config/pnpm'))).toBe(
      'pnpm',
    )
    expect(getPackageManager(path.resolve(fixtures, 'lock-file/pnpm'))).toBe(
      'pnpm',
    )
  })

  it('should be bun with the text lock file', () => {
    expect(
      getPackageManager(path.resolve(fixtures, 'lock-file/bun-text')),
    ).toBe('bun')
  })

  it('should be bun with the binary lock file', () => {
    expect(
      getPackageManager(path.resolve(fixtures, 'lock-file/bun-binary')),
    ).toBe('bun')
  })
})
