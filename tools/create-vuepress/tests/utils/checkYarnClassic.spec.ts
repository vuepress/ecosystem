import type { spawnSync } from 'node:child_process'

import { describe, expect, it, vi } from 'vitest'

type SpawnSync = typeof spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock:
    vi.fn<() => { status: number | null; stdout: string | null }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

const loadCheckYarnClassic = async (): Promise<(cwd?: string) => boolean> =>
  (await import('../../src/utils/checkYarnClassic.js')).checkYarnClassic

describe('checkYarnClassic', () => {
  it('should detect Yarn Classic', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({ status: 0, stdout: '1.22.22\n' })

    const checkYarnClassic = await loadCheckYarnClassic()

    expect(checkYarnClassic()).toBe(true)
    expect(spawnSyncMock).toHaveBeenCalledWith('yarn', ['--version'], {
      shell: false,
    })
  })

  it('should detect Yarn Berry', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({ status: 0, stdout: '4.5.0\n' })

    const checkYarnClassic = await loadCheckYarnClassic()

    expect(checkYarnClassic()).toBe(false)
  })

  it('should return false when yarn fails', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({ status: 127, stdout: '' })

    const checkYarnClassic = await loadCheckYarnClassic()

    expect(checkYarnClassic()).toBe(false)
  })

  it('should not throw when there is no output', async () => {
    vi.resetModules()
    spawnSyncMock.mockReset()
    spawnSyncMock.mockReturnValue({ status: 0, stdout: null })

    const checkYarnClassic = await loadCheckYarnClassic()

    expect(checkYarnClassic()).toBe(false)
  })
})
