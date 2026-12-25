import type { spawnSync } from 'node:child_process'

import { describe, expect, it, vi } from 'vitest'

type SpawnSync = typeof spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock:
    vi.fn<
      (
        command: string,
        args: string[],
        options?: object,
      ) => { status: number | null; stderr?: string; stdout: string | null }
    >(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const loadGetRegistry = async (): Promise<
  (
    packageManager: 'npm' | 'pnpm' | 'yarn',
    lang: 'en' | 'zh',
    cwd?: string,
    yarnClassic?: boolean,
  ) => Promise<string>
> => (await import('../../src/utils/getRegistry.js')).getRegistry

const getSpawnedCommand = (): string => {
  const [command, args] = spawnSyncMock.mock.calls[0] as unknown as [
    string,
    string[],
  ]

  return `${command} ${args.join(' ')}`
}

describe('getRegistry', () => {
  it('should read the npm registry', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: 'https://registry.npmjs.org/\n',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('npm', 'en')).resolves.toBe(
      'https://registry.npmjs.org/',
    )
    expect(getSpawnedCommand()).toBe('npm config get registry')
  })

  it('should read the pnpm registry', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: 'https://registry.npmjs.org/\n',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('pnpm', 'en')).resolves.toBe(
      'https://registry.npmjs.org/',
    )
    expect(getSpawnedCommand()).toBe('pnpm config get registry')
  })

  it('should pass the cwd and spawn options to the command', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: 'https://registry.npmjs.org/\n',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('pnpm', 'en', '/target')).resolves.toBe(
      'https://registry.npmjs.org/',
    )

    const options = spawnSyncMock.mock.calls[0]?.[2]

    expect(options).toMatchObject({
      cwd: '/target',
      encoding: 'utf-8',
      shell: false,
    })
  })

  it('should read the Yarn Classic registry', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: 'https://registry.yarnpkg.com/\n',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('yarn', 'en', undefined, true)).resolves.toBe(
      'https://registry.yarnpkg.com/',
    )
    expect(getSpawnedCommand()).toBe('yarn config get registry')
  })

  it('should read the Yarn Berry npmRegistryServer', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 0,
      stdout: 'https://registry.yarnpkg.com/\n',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('yarn', 'en', undefined, false)).resolves.toBe(
      'https://registry.yarnpkg.com/',
    )
    expect(getSpawnedCommand()).toBe('yarn config get npmRegistryServer')
  })

  it('should reject when the package manager fails', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 1,
      stderr: 'boom',
      stdout: '',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('npm', 'en')).rejects.toThrow('boom')
  })

  it('should report the command and status when there is no stderr', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({
      status: 1,
      stderr: '',
      stdout: '',
    })

    const getRegistry = await loadGetRegistry()

    await expect(getRegistry('pnpm', 'en')).rejects.toThrow(
      '`pnpm config get registry` failed with status 1',
    )
  })
})
