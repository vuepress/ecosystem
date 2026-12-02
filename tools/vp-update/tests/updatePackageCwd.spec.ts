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
})
