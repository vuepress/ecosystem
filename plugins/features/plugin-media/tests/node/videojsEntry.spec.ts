import { readFileSync } from 'node:fs'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import type { MockInstance } from 'vitest'

import { logger } from '../../src/node/logger.js'
import type { MediaPluginOptions } from '../../src/node/options.js'
import { prepareVideoJsEntry } from '../../src/node/prepareVideoJsEntry.js'

const { missing } = vi.hoisted(() => ({ missing: new Set<string>() }))

// Mock the availability check at its source: `getHlsVideoElement` calls
// `isInstalled` through the binding of its own module, so replacing the
// exported helper would not reach it
vi.mock(import('@vuepress/helper'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    isModuleAvailable: (module: string, meta: ImportMeta): boolean =>
      !missing.has(module) && actual.isModuleAvailable(module, meta),
  }
})

interface PreparedEntry {
  /** Content of the generated `@temp/media/videojs.js` / 生成的入口内容 */
  entry: string
  /** Spied warning logger, restored after the test / 记录警告的 logger 间谍 */
  warn: MockInstance<typeof logger.warn>
}

/**
 * Generate the Video.js entry and capture its warnings
 *
 * 生成 Video.js 入口并捕获其警告
 *
 * @param options - Plugin options / 插件配置
 * @param [unavailable] - Packages to report as missing / 需要报告为未安装的包
 * @returns The generated entry and the warning spy / 生成的入口与警告间谍
 */
const prepare = async (
  options: MediaPluginOptions,
  unavailable: string[] = [],
): Promise<PreparedEntry> => {
  const app = await createTestApp({})
  const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

  onTestFinished(() => {
    warn.mockRestore()
  })

  for (const pkg of unavailable) missing.add(pkg)

  try {
    const entry = readFileSync(await prepareVideoJsEntry(app, options), 'utf-8')

    return { entry, warn }
  } finally {
    for (const pkg of unavailable) missing.delete(pkg)
    app.cleanup()
  }
}

describe(prepareVideoJsEntry, () => {
  it('should keep the entry resolvable when Video.js is not used', async () => {
    const { entry } = await prepare({})

    // `loadVideoJs` resolves `@temp/media/videojs.js` for every Video.js
    // player, and the public `@vuepress/plugin-media/client` entry re-exports
    // all of them, so the module must exist even when no Video.js option is
    // enabled. Otherwise importing the client entry fails to resolve it, the
    // same reason a disabled Artplayer still gets an entry.
    expect(entry.trim()).toBe('export {};')
    expect(entry).not.toContain('@videojs/')
  })

  it('should register the elements the options enable', async () => {
    const { entry, warn } = await prepare({ videojs: true })

    // the imports point at the resolved module paths, so the sub-paths are
    // what tells the registered element and skin apart
    expect(entry).toContain('/video/player.js')
    expect(entry).toContain('/video/skin.js')
    expect(entry).toContain('/define/media/hls-video.js')
    expect(entry).toContain('/i18n/index.js')

    // `true` is the lightweight element, so the larger one must not be pulled
    // in, and nothing falls back or is left out, so no warning is allowed
    expect(entry).not.toContain('/media/hlsjs-video.js')
    expect(entry).not.toContain('/media/dash-video.js')
    expect(warn).not.toHaveBeenCalled()
  })

  it('should keep the entry resolvable when @videojs/html is missing', async () => {
    const { entry } = await prepare({ videojs: true }, ['@videojs/html'])

    // `@videojs/html` is an optional peer, so a missing package must not
    // break the build of the components that do not use Video.js
    expect(entry.trim()).toBe('export {};')
    expect(entry).not.toContain('@videojs/')
  })
})
