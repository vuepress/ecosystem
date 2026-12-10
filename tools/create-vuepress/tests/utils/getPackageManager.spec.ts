import type { execSync, spawn, spawnSync } from 'node:child_process'

import type { select } from '@inquirer/prompts'
import { describe, expect, it, vi } from 'vitest'

import type { PackageManager } from '../../src/utils/getPackageManager.js'

type ExecSync = typeof execSync
type Select = typeof select
type Spawn = typeof spawn
type SpawnSync = typeof spawnSync

const { execSyncMock, selectMock, spawnMock, spawnSyncMock } = vi.hoisted(
  () => ({
    execSyncMock: vi.fn<(...args: Parameters<ExecSync>) => unknown>(),
    selectMock:
      vi.fn<
        (config: {
          choices: { name: string; value: string }[]
          message: string
        }) => Promise<string>
      >(),
    spawnMock: vi.fn<(...args: Parameters<Spawn>) => unknown>(),
    spawnSyncMock:
      vi.fn<(command: string, args: string[]) => { status: number | null }>(),
  }),
)

vi.mock(import('@inquirer/prompts'), () => ({
  select: selectMock as unknown as Select,
}))

vi.mock(import('node:child_process'), () => ({
  execSync: execSyncMock as unknown as ExecSync,
  spawn: spawnMock as unknown as Spawn,
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const loadGetPackageManager = async (): Promise<
  (message: string) => Promise<PackageManager>
> => (await import('../../src/utils/getPackageManager.js')).getPackageManager

describe('getPackageManager', () => {
  const resetMocks = (): void => {
    vi.resetModules()
    execSyncMock.mockReset()
    selectMock.mockReset()
    spawnMock.mockReset()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({ status: 127 })
  }

  // importing the module happens for `--help` / `--version` too, so it must
  // not detect the package managers until the prompt is actually shown
  it('should not probe the package managers when the module is imported', async () => {
    resetMocks()
    spawnSyncMock.mockReturnValue({ status: 0 })

    await loadGetPackageManager()

    expect(spawnSyncMock).not.toHaveBeenCalled()
  })

  it('should probe every package manager once and cache the result', async () => {
    resetMocks()
    spawnSyncMock
      .mockReturnValueOnce({ status: 0 })
      .mockReturnValueOnce({ status: 0 })
    selectMock.mockResolvedValue('pnpm')

    const getPackageManager = await loadGetPackageManager()

    await expect(getPackageManager('Choose a package manager')).resolves.toBe(
      'pnpm',
    )
    expect(
      spawnSyncMock.mock.calls.map(
        ([command, args]) => `${command} ${args.join(' ')}`,
      ),
    ).toStrictEqual(['yarn --version', 'pnpm --version'])

    await getPackageManager('Choose a package manager again')

    expect(spawnSyncMock).toHaveBeenCalledTimes(2)
  })

  it('should offer only yarn and npm when yarn is installed', async () => {
    resetMocks()
    spawnSyncMock
      .mockReturnValueOnce({ status: 0 })
      .mockReturnValueOnce({ status: 127 })
    selectMock.mockResolvedValue('yarn')

    const getPackageManager = await loadGetPackageManager()

    await getPackageManager('Choose a package manager')

    expect(selectMock).toHaveBeenCalledWith({
      message: 'Choose a package manager',
      choices: [
        { name: 'yarn', value: 'yarn' },
        { name: 'npm', value: 'npm' },
      ],
    })
  })

  it('should not spawn a process when the action is imported', async () => {
    resetMocks()

    await import('../../src/action.js')

    expect(spawnSyncMock).not.toHaveBeenCalled()
    expect(spawnMock).not.toHaveBeenCalled()
    expect(execSyncMock).not.toHaveBeenCalled()
  })

  it('should offer only pnpm and npm when pnpm is installed', async () => {
    resetMocks()
    spawnSyncMock
      .mockReturnValueOnce({ status: 127 })
      .mockReturnValueOnce({ status: 0 })
    selectMock.mockResolvedValue('pnpm')

    const getPackageManager = await loadGetPackageManager()

    await getPackageManager('Choose a package manager')

    expect(selectMock).toHaveBeenCalledWith({
      message: 'Choose a package manager',
      choices: [
        { name: 'pnpm', value: 'pnpm' },
        { name: 'npm', value: 'npm' },
      ],
    })
  })
})
