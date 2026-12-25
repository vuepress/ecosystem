import { beforeEach, describe, expect, it, vi } from 'vitest'

import { updatePackages } from '../src/utils/updatePackage.js'

// oxlint-disable vitest/no-hooks -- the mocked getVersion calls are cleared before each test

const { getVersionMock } = vi.hoisted(() => ({
  getVersionMock: vi.fn<() => Promise<string>>(() => Promise.resolve('2.0.0')),
}))

vi.mock(import('../src/utils/getVersion.js'), () => ({
  getVersion: getVersionMock,
}))

const TARGET_DIR = '/tmp/vp-update-site'

describe(updatePackages, () => {
  beforeEach(() => {
    getVersionMock.mockClear()
  })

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

  it('should leave protocol and non-SemVer specifiers untouched', async () => {
    const dependencies = {
      '@vuepress/client': 'workspace:*',
      '@vuepress/helper': 'workspace:^',
      '@vuepress/plugin-a': 'catalog:',
      'vuepress-plugin-a': 'catalog:default',
      'vuepress-theme-a': 'file:../theme',
      'vuepress-plugin-b': 'link:../plugin',
      'vuepress-plugin-c': 'portal:../plugin',
      'vuepress-plugin-d': 'patch:vuepress-plugin-d@1.0.0#./patches/d.patch',
      'vuepress-plugin-e': 'npm:fork-pkg@^1.0.0',
      'vuepress-plugin-f': 'git+https://github.com/user/repo.git',
      'vuepress-plugin-g': 'git+ssh://git@github.com/user/repo.git',
      'vuepress-plugin-h': 'github:user/repo',
      'vuepress-plugin-i': 'https://example.com/plugin.tgz',
      'vuepress-plugin-j': 'latest',
      'vuepress-plugin-k': './local-plugin',
      'vue': 'file:../vue',
      'vuepress': 'workspace:*',
      'vuepress-webpack': 'link:../webpack',
    }
    const original = { ...dependencies }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(getVersionMock).not.toHaveBeenCalled()
    expect(dependencies).toStrictEqual(original)
  })

  it('should keep valid ranges updating when mixed with protocol specifiers', async () => {
    const dependencies = {
      'vuepress': '^2.0.0-rc.1',
      'vuepress-plugin-local': 'workspace:*',
      'vuepress-plugin-toolbar': '^2.0.0',
    }
    getVersionMock.mockResolvedValueOnce('2.0.0')
    getVersionMock.mockResolvedValueOnce('2.4.0')

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(getVersionMock).toHaveBeenCalledTimes(2)
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress',
      'next',
      TARGET_DIR,
    )
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress-plugin-toolbar',
      'latest',
      TARGET_DIR,
    )
    expect(dependencies).toStrictEqual({
      'vuepress': '2.0.0',
      'vuepress-plugin-local': 'workspace:*',
      'vuepress-plugin-toolbar': '^2.4.0',
    })
  })

  it('should follow the latest tag and keep the range prefix for third-party plugins and themes', async () => {
    getVersionMock.mockResolvedValueOnce('2.4.0')
    getVersionMock.mockResolvedValueOnce('2.4.0')
    getVersionMock.mockResolvedValueOnce('2.4.0')
    const dependencies = {
      'vuepress-plugin-toolbar': '^2.0.0',
      '@scope/vuepress-theme-custom': '~2.1.0',
      'vuepress-theme-pinned': '2.0.0',
    }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(getVersionMock).toHaveBeenCalledTimes(3)
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress-plugin-toolbar',
      'latest',
      TARGET_DIR,
    )
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      '@scope/vuepress-theme-custom',
      'latest',
      TARGET_DIR,
    )
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress-theme-pinned',
      'latest',
      TARGET_DIR,
    )
    expect(dependencies).toStrictEqual({
      'vuepress-plugin-toolbar': '^2.4.0',
      '@scope/vuepress-theme-custom': '~2.4.0',
      'vuepress-theme-pinned': '2.4.0',
    })
  })

  it('should follow the next tag for third-party plugins and themes on prerelease ranges', async () => {
    getVersionMock.mockResolvedValueOnce('3.0.0-alpha.2')
    getVersionMock.mockResolvedValueOnce('3.0.0-beta.3')
    const dependencies = {
      'vuepress-plugin-toolbar': '^3.0.0-alpha.1',
      '@scope/vuepress-theme-custom': '~3.0.0-beta.2',
    }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(getVersionMock).toHaveBeenCalledTimes(2)
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      'vuepress-plugin-toolbar',
      'next',
      TARGET_DIR,
    )
    expect(getVersionMock).toHaveBeenCalledWith(
      'pnpm',
      '@scope/vuepress-theme-custom',
      'next',
      TARGET_DIR,
    )
    expect(dependencies).toStrictEqual({
      'vuepress-plugin-toolbar': '^3.0.0-alpha.2',
      '@scope/vuepress-theme-custom': '~3.0.0-beta.3',
    })
  })
})
