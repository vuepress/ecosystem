import { afterEach, describe, expect, it, vi } from 'vitest'

import { getVersion } from '../src/utils/getVersion.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the env stubs and mocks are reset after each test

type SpawnSync = typeof import('node:child_process').spawnSync

const { fetchMock, spawnSyncMock } = vi.hoisted(() => ({
  fetchMock: vi.fn<typeof fetch>(),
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
vi.stubGlobal('fetch', fetchMock)

const DEFAULT_REGISTRY = 'https://registry.npmjs.org/'

describe('getVersion registry fallback', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

  it.each([
    ['missing binary', {}],
    ['empty output', { status: 0, stdout: Buffer.from('') }],
    ['literal undefined', { status: 0, stdout: Buffer.from('undefined\n') }],
    ['invalid url', { status: 0, stdout: Buffer.from('undefined/\n') }],
  ])(
    'should request the default registry once when the probe returns %s',
    async (label, probeResult) => {
      vi.stubEnv('npm_config_registry', '')
      spawnSyncMock.mockReturnValue(probeResult)
      fetchMock.mockResolvedValue(Response.json({ latest: '2.0.0' }))

      await expect(
        getVersion(
          'pnpm',
          'vuepress',
          'latest',
          `/tmp/vp-update-site/get-version-fallback/${label}`,
        ),
      ).resolves.toBe('2.0.0')
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenCalledWith(
        `${DEFAULT_REGISTRY}-/package/vuepress/dist-tags`,
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      )
    },
  )

  it('should request the default registry when bun is installed but fails to probe', async () => {
    vi.stubEnv('npm_config_registry', '')
    spawnSyncMock.mockReturnValue({ status: 1 })
    fetchMock.mockResolvedValue(Response.json({ latest: '2.0.0' }))

    await expect(
      getVersion(
        'bun',
        'vuepress',
        'latest',
        '/tmp/vp-update-site/get-version-fallback/bun',
      ),
    ).resolves.toBe('2.0.0')
    expect(spawnSyncMock).toHaveBeenCalledWith(
      'npm',
      ['config', 'get', 'registry'],
      expect.objectContaining({
        cwd: '/tmp/vp-update-site/get-version-fallback/bun',
      }),
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      `${DEFAULT_REGISTRY}-/package/vuepress/dist-tags`,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
  })
})
