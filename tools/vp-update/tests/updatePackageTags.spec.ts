import { describe, expect, it, vi } from 'vitest'

import { updatePackages } from '../src/utils/updatePackage.js'

const { fetchMock } = vi.hoisted(() => ({
  fetchMock: vi.fn<typeof fetch>(),
}))

vi.stubGlobal('fetch', fetchMock)

vi.mock(import('../src/utils/registry.js'), () => ({
  getRegistry: (): string => 'https://registry.npmjs.org/',
}))

const TARGET_DIR = '/tmp/vp-update-site'

describe(updatePackages, () => {
  it('should keep a stable third-party plugin on the latest tag', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ latest: '2.0.0', next: '3.0.0-alpha.1' }),
    )
    const dependencies = { 'vuepress-plugin-toolbar': '^2.0.0' }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(dependencies).toStrictEqual({ 'vuepress-plugin-toolbar': '^2.0.0' })
  })

  it('should fall back to the next tag when latest is missing', async () => {
    fetchMock.mockResolvedValue(Response.json({ next: '3.0.0-alpha.1' }))
    const dependencies = { 'vuepress-plugin-toolbar': '^2.0.0' }

    await updatePackages('pnpm', dependencies, TARGET_DIR)

    expect(dependencies).toStrictEqual({
      'vuepress-plugin-toolbar': '^3.0.0-alpha.1',
    })
  })
})
