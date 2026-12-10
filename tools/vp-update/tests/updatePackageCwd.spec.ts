import { describe, expect, it, vi } from 'vitest'

import { updatePackages } from '../src/utils/updatePackage.js'

const { getVersionMock } = vi.hoisted(() => ({
  getVersionMock: vi.fn<() => Promise<string>>(() => Promise.resolve('2.0.0')),
}))

vi.mock(import('../src/utils/getVersion.js'), () => ({
  getVersion: getVersionMock,
}))

const TARGET_DIR = '/tmp/vp-update-site'

describe(updatePackages, () => {
  it('should probe versions in the given dir', async () => {
    await updatePackages(
      'pnpm',
      { vuepress: '^2.0.0', vue: '^3.5.0' },
      TARGET_DIR,
    )

    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress',
      'next',
      TARGET_DIR,
    )
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vue',
      'latest',
      TARGET_DIR,
    )
  })

  it('should keep probing in cwd by default', async () => {
    await updatePackages('pnpm', { vue: '^3.5.0' })

    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vue',
      'latest',
      process.cwd(),
    )
  })

  it('should update every official tool package from the next tag', async () => {
    const dependencies = Object.fromEntries(
      [
        '@vuepress/helper',
        '@vuepress/highlighter-helper',
        '@vuepress/search-helper',
        '@vuepress/shiki-twoslash',
        '@vuepress/test-utils',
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
      expect(dependencies[name]).toBe('2.0.0')
    }
  })

  it.each(['@vuepress/client', '@vuepress/shared'])(
    'should suggest the vuepress subpath of %s',
    async (dependency) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})

      await updatePackages('pnpm', { [dependency]: '^2.0.0' })

      expect(error).toHaveBeenCalledWith(
        `"${dependency}" is deprecated, please remove it from your dependencies and import from "${dependency.slice(1)}" instead.`,
      )

      error.mockRestore()
    },
  )
})
