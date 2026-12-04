import { afterEach, describe, expect, it, vi } from 'vitest'

import { getVersion } from '../src/utils/getVersion.js'
import type { PackageManager } from '../src/utils/packageManager.js'

// oxlint-disable vitest/no-hooks -- the mocks are reset after each test

const { fetchMock, getRegistryMock } = vi.hoisted(() => ({
  fetchMock: vi.fn<typeof fetch>(),
  getRegistryMock: vi.fn<
    (packageManager: PackageManager, cwd?: string) => string
  >(() => 'https://registry.npmjs.org/'),
}))

vi.stubGlobal('fetch', fetchMock)
vi.mock(import('../src/utils/registry.js'), () => ({
  getRegistry: getRegistryMock,
}))

const TARGET_DIR = '/tmp/vp-update-site'

/**
 * Mock a `dist-tags` response of the npm registry
 *
 * @param tags - The dist tags to respond with / 要返回的 dist-tags
 * @param status - The status code of the response / 响应的状态码
 */
const mockRegistryResponse = (
  tags: Record<string, string>,
  status = 200,
): void => {
  fetchMock.mockResolvedValue(Response.json(tags, { status }))
}

describe(getVersion, () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should probe the version in the given dir', async () => {
    mockRegistryResponse({ latest: '1.9.0', next: '2.0.0-rc.1' })

    await expect(getVersion('pnpm', 'vue', 'latest', TARGET_DIR)).resolves.toBe(
      '1.9.0',
    )
    expect(getRegistryMock).toHaveBeenCalledWith('pnpm', TARGET_DIR)
  })

  it('should keep probing in cwd by default', async () => {
    mockRegistryResponse({ latest: '1.9.0', next: '2.0.0-rc.1' })

    await expect(getVersion('pnpm', 'vue', 'latest')).resolves.toBe('1.9.0')
    expect(getRegistryMock).toHaveBeenCalledWith('pnpm', process.cwd())
  })

  it('should fall back to latest when the next tag is missing', async () => {
    mockRegistryResponse({ latest: '2.0.0' })

    await expect(
      getVersion('pnpm', 'vuepress', 'next', TARGET_DIR),
    ).resolves.toBe('2.0.0')
  })

  it('should fall back to next when the latest tag is missing', async () => {
    mockRegistryResponse({ next: '2.0.0-rc.1' })

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).resolves.toBe('2.0.0-rc.1')
  })

  it('should prefer latest when it is newer than next', async () => {
    mockRegistryResponse({ latest: '2.0.0', next: '2.0.0-rc.1' })

    await expect(
      getVersion('pnpm', 'vuepress', 'next', TARGET_DIR),
    ).resolves.toBe('2.0.0')
  })

  it('should keep next when it is newer than latest', async () => {
    mockRegistryResponse({ latest: '1.9.0', next: '2.0.0-rc.1' })

    await expect(
      getVersion('pnpm', 'vuepress', 'next', TARGET_DIR),
    ).resolves.toBe('2.0.0-rc.1')
  })

  it('should pick the newer tag in auto mode', async () => {
    mockRegistryResponse({ latest: '1.9.0', next: '2.0.0-rc.1' })

    await expect(
      getVersion('pnpm', 'vuepress', 'auto', TARGET_DIR),
    ).resolves.toBe('2.0.0-rc.1')
  })

  it('should reject instead of returning undefined when no tag is published', async () => {
    mockRegistryResponse({})

    await expect(
      getVersion('pnpm', 'vuepress', 'next', TARGET_DIR),
    ).rejects.toThrow('No "next" version is published')
  })

  it('should retry and reject when the registry response is malformed', async () => {
    // oxlint-disable-next-line typescript/require-await -- a fresh response is needed for every retry
    fetchMock.mockImplementation(async () => new Response('{', { status: 200 }))

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).rejects.toThrow('Can not get version info from')

    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('should reject when the registry response is not ok', async () => {
    mockRegistryResponse({ latest: '2.0.0' }, 500)

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).rejects.toThrow('Can not get version info from')

    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('should retry and reject when the registry request times out', async () => {
    fetchMock.mockRejectedValue(
      new DOMException(
        'The operation was aborted due to timeout',
        'TimeoutError',
      ),
    )

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).rejects.toThrow('Can not get version info from')

    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('should send credentials of the registry url as basic auth', async () => {
    getRegistryMock.mockReturnValueOnce(
      'https://user:secret@registry.example.com/',
    )
    mockRegistryResponse({ latest: '2.0.0' })

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).resolves.toBe('2.0.0')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://registry.example.com/-/package/vuepress/dist-tags',
      expect.objectContaining({
        headers: { authorization: 'Basic dXNlcjpzZWNyZXQ=' },
      }),
    )
  })

  it('should support private registries served over http', async () => {
    getRegistryMock.mockReturnValueOnce('http://localhost:4873/')
    mockRegistryResponse({ latest: '2.0.0' })

    await expect(
      getVersion('pnpm', 'vuepress', 'latest', TARGET_DIR),
    ).resolves.toBe('2.0.0')

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4873/-/package/vuepress/dist-tags',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
  })
})
