import { EventEmitter } from 'node:events'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { getVersion } from '../src/utils/getVersion.js'
import type { PackageManager } from '../src/utils/packageManager.js'

// oxlint-disable typescript/consistent-type-imports -- the callback signatures of the mocked node modules are only available through their module types
// oxlint-disable vitest/no-hooks -- the mocks are reset after each test
// oxlint-disable unicorn/prefer-event-target -- the mocked https response is a Node.js stream

type RegistryResponse = EventEmitter & { statusCode: number }
type HttpsGet = (
  url: string,
  onResponse: (response: RegistryResponse) => void,
) => EventEmitter

const { getMock, getRegistryMock } = vi.hoisted(() => ({
  getMock: vi.fn<HttpsGet>(),
  getRegistryMock: vi.fn<
    (packageManager: PackageManager, cwd?: string) => string
  >(() => 'https://registry.npmjs.org/'),
}))

vi.mock(import('node:https'), () => ({
  get: getMock as unknown as typeof import('node:https').get,
}))
vi.mock(import('../src/utils/registry.js'), () => ({
  getRegistry: getRegistryMock,
}))

const TARGET_DIR = '/tmp/vp-update-site'

/**
 * Mock a `dist-tags` response of the npm registry
 *
 * @param tags - The dist tags to respond with / 要返回的 dist-tags
 */
const mockRegistryResponse = (tags: Record<string, string>): void => {
  getMock.mockImplementation((_url, onResponse) => {
    const response = new EventEmitter() as RegistryResponse

    response.statusCode = 200

    queueMicrotask(() => {
      onResponse(response)
      response.emit('data', JSON.stringify(tags))
      response.emit('end')
    })

    return new EventEmitter()
  })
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
})
