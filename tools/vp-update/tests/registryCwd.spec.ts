import { afterEach, describe, expect, it, vi } from 'vitest'

import { checkTaobaoRegistry, getRegistry } from '../src/utils/registry.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the env stubs and the probe mock are reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock: vi.fn<() => { stdout?: Buffer }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const TARGET_DIR = '/tmp/vp-update-site'

const REGISTRY_OUTPUT = 'https://registry.npmjs.org/\n'
const TAOBAO_REGISTRY_OUTPUT = 'https://registry.npm.taobao.org/\n'
const NPM_MIRROR_REGISTRY = 'https://registry.npmmirror.com/'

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

    expect(getRegistry('pnpm', TARGET_DIR)).toBe('https://registry.npmjs.org/')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: TARGET_DIR }),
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

    expect(getRegistry('pnpm', TARGET_DIR)).toBe('')
  })

  it('should use the yarn binary and the registry key for Yarn Classic', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(REGISTRY_OUTPUT),
    })

    expect(getRegistry('yarn1', TARGET_DIR)).toBe('https://registry.npmjs.org/')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })

  it('should use npmRegistryServer for Yarn Berry', () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from('https://registry.yarnpkg.com\n'),
    })

    expect(getRegistry('yarn', TARGET_DIR)).toBe(
      'https://registry.yarnpkg.com/',
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'npmRegistryServer'],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })
})

describe(checkTaobaoRegistry, () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

  it('should reset the taobao registry in the given dir', () => {
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(TAOBAO_REGISTRY_OUTPUT),
    })

    checkTaobaoRegistry('pnpm', TARGET_DIR)

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['config', 'set', 'registry', NPM_MIRROR_REGISTRY],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })

  it('should reset the taobao registry with the yarn binary for Yarn Classic', () => {
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(TAOBAO_REGISTRY_OUTPUT),
    })

    checkTaobaoRegistry('yarn1', TARGET_DIR)

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'registry'],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'set', 'registry', NPM_MIRROR_REGISTRY],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })

  it('should reset npmRegistryServer for Yarn Berry', () => {
    spawnSyncMock.mockReturnValue({
      stdout: Buffer.from(TAOBAO_REGISTRY_OUTPUT),
    })

    checkTaobaoRegistry('yarn', TARGET_DIR)

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'get', 'npmRegistryServer'],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn',
      ['config', 'set', 'npmRegistryServer', NPM_MIRROR_REGISTRY],
      expect.objectContaining({ cwd: TARGET_DIR }),
    )
  })
})
