import type { spawnSync } from 'node:child_process'

import { describe, expect, it, vi } from 'vitest'

import { checkYarnClassic } from '../../src/utils/checkYarnClassic.js'

type SpawnSync = typeof spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock:
    vi.fn<() => { status: number | null; stdout: string | null }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

describe(checkYarnClassic, () => {
  it('should detect Yarn Classic', () => {
    spawnSyncMock.mockReturnValue({ status: 0, stdout: '1.22.22\n' })

    expect(checkYarnClassic()).toBe(true)
  })

  it('should detect Yarn Berry', () => {
    spawnSyncMock.mockReturnValue({ status: 0, stdout: '4.5.0\n' })

    expect(checkYarnClassic()).toBe(false)
  })

  it('should return false when yarn fails', () => {
    spawnSyncMock.mockReturnValue({ status: 127, stdout: '' })

    expect(checkYarnClassic()).toBe(false)
  })

  // `stdio: 'ignore'` used to make `stdout` null and throw on `.toString()`.
  it('should not throw when there is no output', () => {
    spawnSyncMock.mockReturnValue({ status: 0, stdout: null })

    expect(checkYarnClassic()).toBe(false)
  })

  it('should run the command in the given directory', () => {
    spawnSyncMock.mockReturnValue({ status: 0, stdout: '1.22.22\n' })

    checkYarnClassic('/tmp/example')

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'yarn --version',
      [],
      expect.objectContaining({
        cwd: '/tmp/example',
        encoding: 'utf-8',
        shell: true,
      }),
    )
  })
})
