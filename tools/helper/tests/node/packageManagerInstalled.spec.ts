import { afterEach, describe, expect, it, vi } from 'vitest'

import { getPackageManager } from '../../src/node/utils/packageManager.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the probe mock is reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { spawnSyncMock } = vi.hoisted(() => ({
  spawnSyncMock: vi.fn<() => { status?: number }>(),
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

describe(getPackageManager, () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should cache a missing package manager', () => {
    spawnSyncMock.mockReturnValue({ status: 1 })

    expect(getPackageManager('/tmp/helper-site/negative-cache')).toBe('npm')
    expect(spawnSyncMock).toHaveBeenCalledTimes(3)

    expect(getPackageManager('/tmp/helper-site/negative-cache')).toBe('npm')
    expect(spawnSyncMock).toHaveBeenCalledTimes(3)
  })

  it('should cache an installed package manager', async () => {
    // The positive result shares the same module-level cache, so load the
    // module again for a clean state instead of relying on the test order.
    vi.resetModules()
    const { getPackageManager: freshGetPackageManager } =
      await import('../../src/node/utils/packageManager.js')

    spawnSyncMock.mockReturnValue({ status: 0 })

    expect(freshGetPackageManager('/tmp/helper-site/positive-cache')).toBe(
      'pnpm',
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(1)

    expect(freshGetPackageManager('/tmp/helper-site/positive-cache')).toBe(
      'pnpm',
    )
    expect(spawnSyncMock).toHaveBeenCalledTimes(1)
  })
})
