import { afterEach, describe, expect, it, vi } from 'vitest'

import { checkTaobaoRegistry, getRegistry } from '../src/utils/registry.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the env stubs and the probe mock are reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock: vi.fn<() => { stdout: Buffer }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const TARGET_DIR = '/tmp/vp-update-site'

describe(getRegistry, () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

  it('should probe the registry in the given dir', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from('https://registry.npmjs.org/\n'),
    })

    expect(getRegistry('pnpm', TARGET_DIR)).toBe('https://registry.npmjs.org/')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm config get registry',
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })

  it('should keep probing in cwd by default', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from('https://registry.npmjs.org/\n'),
    })

    expect(getRegistry('pnpm')).toBe('https://registry.npmjs.org/')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm config get registry',
      expect.objectContaining({ cwd: process.cwd() }),
    )
  })
})

describe(checkTaobaoRegistry, () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should reset the taobao registry in the given dir', () => {
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from('https://registry.npm.taobao.org/\n'),
    })

    checkTaobaoRegistry('pnpm', TARGET_DIR)

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm config get registry',
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm config set registry https://registry.npmmirror.com/',
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })
})
