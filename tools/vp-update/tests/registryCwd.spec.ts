import { afterEach, describe, expect, it, vi } from 'vitest'

import { getRegistry } from '../src/utils/registry.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the env stubs and the probe mock are reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock: vi.fn<() => { stdout?: Buffer }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const REGISTRY_OUTPUT = 'https://registry.npmjs.org/\n'

describe(getRegistry, () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

  it('should probe the registry in the given dir', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('pnpm', '/tmp/vp-update-site/probe')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: '/tmp/vp-update-site/probe' }),
    )
  })

  it('should keep probing in cwd by default', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('pnpm')).toBe('https://registry.npmjs.org/')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: process.cwd() }),
    )
  })

  it('should tolerate a missing package manager binary', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({})

    expect(getRegistry('pnpm', '/tmp/vp-update-site/missing-bin')).toBe('')
  })

  it('should use the yarn binary and the registry key for Yarn Classic', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('yarn1', '/tmp/vp-update-site/yarn-classic')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: '/tmp/vp-update-site/yarn-classic' }),
    )
  })

  it('should use npmRegistryServer for Yarn Berry', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from('https://registry.yarnpkg.com\n'),
    })

    expect(getRegistry('yarn', '/tmp/vp-update-site/yarn-berry')).toBe(
      'https://registry.yarnpkg.com/',
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'npmRegistryServer'],
      expect.objectContaining({ cwd: '/tmp/vp-update-site/yarn-berry' }),
    )
  })

  it('should probe the registry once per package manager and dir', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('pnpm', '/tmp/vp-update-site/memo')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(getRegistry('pnpm', '/tmp/vp-update-site/memo')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(1)
  })

  it('should probe the registry for each package manager', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('pnpm', '/tmp/vp-update-site/memo-per-pm')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(getRegistry('npm', '/tmp/vp-update-site/memo-per-pm')).toBe(
      'https://registry.npmjs.org/',
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(2)
  })
})
