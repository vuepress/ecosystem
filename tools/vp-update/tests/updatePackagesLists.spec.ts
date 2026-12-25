import { describe, expect, it, vi } from 'vitest'

import { OFFICIAL_PACKAGES } from '../src/config/packages.js'
import { updatePackages } from '../src/utils/updatePackage.js'

const { getVersionMock } = vi.hoisted(() => ({
  getVersionMock: vi.fn<
    (
      packageManager: string,
      packageName: string,
      tag?: string,
      cwd?: string,
    ) => Promise<string>
  >(() => Promise.resolve('2.0.0-rc.145')),
}))

vi.mock(import('../src/utils/getVersion.js'), () => ({
  getVersion: getVersionMock,
}))

const TARGET_DIR = '/tmp/vp-update-site'

describe(updatePackages, () => {
  it('should update vp-update itself as an exact official package version', async () => {
    getVersionMock.mockClear()

    const dependencies = { 'vp-update': '^2.0.0-rc.1' }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vp-update',
      'next',
      TARGET_DIR,
    )
    expect(dependencies['vp-update']).toBe('2.0.0-rc.145')
  })

  it('should pin every official package and plugin/theme to the next version', async () => {
    getVersionMock.mockClear()

    const dependencies = Object.fromEntries(
      [
        ...OFFICIAL_PACKAGES,
        '@vuepress/plugin-blog',
        '@vuepress/theme-default',
        '@vuepress/theme-helper',
      ].map((name) => [name, '^2.0.0-rc.1']),
    )

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    for (const name of Object.keys(dependencies)) {
      expect(getVersionMock).toHaveBeenCalledWith(
        'pnpm',
        name,
        'next',
        TARGET_DIR,
      )
      expect(dependencies[name]).toBe('2.0.0-rc.145')
    }
  })

  it('should pin deprecated packages to the exact next version', async () => {
    getVersionMock.mockClear()

    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const dependencies = Object.fromEntries(
      [
        '@vuepress/cli',
        '@vuepress/client',
        '@vuepress/core',
        '@vuepress/markdown',
        '@vuepress/shared',
        '@vuepress/utils',
      ].map((name) => [name, '^2.0.0-rc.1']),
    )

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    for (const name of Object.keys(dependencies)) {
      expect(getVersionMock).toHaveBeenCalledWith(
        'pnpm',
        name,
        'next',
        TARGET_DIR,
      )
      expect(dependencies[name]).toBe('2.0.0-rc.145')
    }

    expect(error).toHaveBeenCalledTimes(6)

    error.mockRestore()
  })
})
