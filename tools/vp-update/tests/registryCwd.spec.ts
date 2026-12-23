import { afterEach, describe, expect, it, vi } from 'vitest'

import { getRegistry } from '../src/utils/registry.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the env stubs and the probe mock are reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock:
    vi.fn<
      (
        command: string,
        args: string[],
        options?: Record<string, unknown>,
      ) => { stdout?: Buffer; status?: number | null }
    >(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const REGISTRY_OUTPUT = 'https://registry.npmjs.org/\n'
const DEFAULT_REGISTRY = 'https://registry.npmjs.org/'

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

  it('should fall back to the default registry when the package manager binary is missing', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({})

    expect(getRegistry('pnpm', '/tmp/vp-update-site/missing-bin')).toBe(
      DEFAULT_REGISTRY,
    )
  })

  it.each([
    '',
    'undefined',
    'undefined/',
    'not-a-url',
    'ftp://registry.example.com/',
  ])('should ignore the invalid registry output %j', (output) => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({ stdout: Buffer.from(output) })

    expect(
      getRegistry(
        'pnpm',
        `/tmp/vp-update-site/invalid-output/${encodeURIComponent(output)}`,
      ),
    ).toBe(DEFAULT_REGISTRY)
  })

  it('should prefer npm_config_registry over probing the package manager', () => {
    vi.stubEnv('npm_config_registry', 'https://registry.example.com')

    expect(getRegistry('pnpm', '/tmp/vp-update-site/env-registry')).toBe(
      'https://registry.example.com/',
    )
    expect(spawnSyncMock).not.toHaveBeenCalled()
  })

  it('should ignore an invalid npm_config_registry and probe the package manager', () => {
    vi.stubEnv('npm_config_registry', 'undefined')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(
      getRegistry('pnpm', '/tmp/vp-update-site/invalid-env-registry'),
    ).toBe(DEFAULT_REGISTRY)
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'get', 'registry'],
      expect.objectContaining({
        cwd: '/tmp/vp-update-site/invalid-env-registry',
      }),
    )
  })

  it('should use the npm registry command for bun without probing bun itself', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('bun', '/tmp/vp-update-site/bun-installed')).toBe(
      DEFAULT_REGISTRY,
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(1)
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'npm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: '/tmp/vp-update-site/bun-installed' }),
    )
  })

  it('should not probe bun when it reports a failing version command', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({ status: 1 })

    expect(getRegistry('bun', '/tmp/vp-update-site/bun-broken')).toBe(
      DEFAULT_REGISTRY,
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(1)
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'npm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: '/tmp/vp-update-site/bun-broken' }),
    )
  })

  it('should use npm_config_registry for bun without spawning a command', () => {
    vi.stubEnv('npm_config_registry', 'https://registry.example.com')

    expect(getRegistry('bun', '/tmp/vp-update-site/bun-env')).toBe(
      'https://registry.example.com/',
    )
    expect(spawnSyncMock).not.toHaveBeenCalled()
  })

  it('should fall back to the default registry when npm is missing for bun', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({})

    expect(getRegistry('bun', '/tmp/vp-update-site/bun-missing-npm')).toBe(
      DEFAULT_REGISTRY,
    )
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
