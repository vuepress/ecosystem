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

  it('should use hlsjs-video when it is asked for and installed', async () => {
    const { entry, warn } = await prepare({ videojs: 'hlsjs' })

    // the more compatible element wins over the fallback when it is available
    expect(entry).toContain('/define/media/hlsjs-video.js')
    expect(entry).not.toContain('/define/media/hls-video.js')
    expect(warn).not.toHaveBeenCalled()
  })

  it('should warn once and fall back to hls-video when @videojs/hlsjs-video is missing', async () => {
    const { entry, warn } = await prepare({ videojs: 'hlsjs' }, [
      '@videojs/hlsjs-video',
    ])

    // a missing optional peer must not break the build, the player keeps
    // working with the built-in element instead
    expect(entry).toContain('/define/media/hls-video.js')
    expect(entry).not.toContain('/define/media/hlsjs-video.js')

    // the warning tells the user why the requested element is not used, and
    // it is logged once instead of once per page or player
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('falls back to hls-video'),
    )
  })

  it('should register dash-video when videojsDash is enabled and installed', async () => {
    const { entry, warn } = await prepare({ videojsDash: true })

    // the DASH element is a media element, so it reuses the video player
    expect(entry).toContain('/define/media/dash-video.js')
    expect(entry).toContain('/video/player.js')
    expect(warn).not.toHaveBeenCalled()
  })

  it('should warn once and skip dash-video when @videojs/dash-video is missing', async () => {
    const { entry, warn } = await prepare({ videojsDash: true }, [
      '@videojs/dash-video',
    ])

    // the option only registers the element, so a missing package leaves DASH
    // sources to the browser without failing the build
    expect(entry).not.toContain('/define/media/dash-video.js')
    expect(entry).not.toContain('/audio/')

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('DASH sources are left to the browser'),
    )
  })

  it('should register the language packs and the custom translations', async () => {
    const { entry } = await prepare({
      videojs: true,
      videojsLocales: {
        'zh-CN': { buttons: { play: '播放' } },
        'fr': { buttons: { play: 'Lire' } },
      },
    })

    // a locale has to be registered through the named export, not through the
    // side-effect import, otherwise `registerI18n` is undefined at runtime
    expect(entry).toContain('import { registerI18n } from')
    expect(entry).toContain('/i18n/locales/zh-CN/register.js')
    expect(entry).toContain('/i18n/locales/fr/register.js')
    expect(entry).toContain(
      'registerI18n("zh-CN", {"buttons":{"play":"播放"}});',
    )
    expect(entry).toContain('registerI18n("fr", {"buttons":{"play":"Lire"}});')

    // Video.js lazy-loads the pack of a locale only while no locale has been
    // registered, so every used pack has to be imported, and the imports are
    // sorted to keep the generated file stable
    expect(entry.indexOf('/i18n/locales/fr/register.js')).toBeLessThan(
      entry.indexOf('/i18n/locales/zh-CN/register.js'),
    )
  })

  it('should resolve the language pack regardless of the tag casing', async () => {
    const { entry } = await prepare({
      videojs: true,
      videojsLocales: { 'ZH-cn': { buttons: { play: '播放' } } },
    })

    // the bundled tags are matched case-insensitively, so a lowercase site
    // language still loads the pack Video.js ships under the canonical casing
    expect(entry).toContain('/i18n/locales/zh-CN/register.js')
    expect(entry).toContain('registerI18n("ZH-cn",')
  })

  it('should register a custom locale without a language pack', async () => {
    const { entry } = await prepare({
      videojs: true,
      videojsLocales: { xx: { buttons: { play: 'Play' } } },
    })

    // Video.js has no pack for an unsupported tag, so registering it must not
    // import a module that does not exist
    expect(entry).not.toContain('/i18n/locales/')
    expect(entry).toContain('registerI18n("xx",')
  })

  it('should import the i18n module without registering locales by default', async () => {
    const { entry } = await prepare({ videojsAudio: true })

    // `@videojs/html/i18n` is imported for its side effect when no custom
    // translation is passed, and `registerI18n` must not be called
    expect(entry).toContain('import "')
    expect(entry).toContain('/i18n/index.js')
    expect(entry).not.toContain('registerI18n')
    expect(entry).not.toContain('/i18n/locales/')
  })

  it('should register the audio player for videojsAudio', async () => {
    const { entry } = await prepare({ videojsAudio: true })

    // Spotify is the only audio provider, so the audio player has its own
    // element, player and skin
    expect(entry).toContain('/audio/player.js')
    expect(entry).toContain('/audio/skin.js')
    expect(entry).toContain('/define/media/hls-audio.js')
    expect(entry).not.toContain('/video/')
  })

  it('should register an audio provider in the audio player', async () => {
    const { entry } = await prepare({ videojsProviders: ['spotify'] })

    // `spotify` provides audio, so it must not pull in the video player
    expect(entry).toContain('/audio/player.js')
    expect(entry).toContain('/audio/skin.js')
    expect(entry).toContain('/define/media/spotify-audio.js')
    expect(entry).not.toContain('/video/')
    expect(entry).not.toContain('/media/hls-audio.js')
  })

  it('should register a video provider in the video player', async () => {
    const { entry } = await prepare({ videojsProviders: ['youtube'] })

    // a video provider is played by the video player, so the audio player is
    // not part of the entry
    expect(entry).toContain('/video/player.js')
    expect(entry).toContain('/video/skin.js')
    expect(entry).toContain('/define/media/youtube-video.js')
    expect(entry).not.toContain('/audio/')
  })

  it('should split the provider elements between the video and audio players', async () => {
    const { entry } = await prepare({
      videojsProviders: ['youtube', 'spotify'],
    })

    // the elements are grouped by the media they play, so the audio provider
    // is imported after the audio player instead of with the video elements
    expect(entry.indexOf('/define/media/youtube-video.js')).toBeLessThan(
      entry.indexOf('/audio/player.js'),
    )
    expect(entry.indexOf('/define/media/spotify-audio.js')).toBeGreaterThan(
      entry.indexOf('/audio/player.js'),
    )
  })

  it('should skip a provider whose package is missing', async () => {
    const { entry } = await prepare({ videojsProviders: ['youtube'] }, [
      '@videojs/youtube-video',
    ])

    // every provider is an optional peer, so a missing one is skipped instead
    // of being imported and breaking the build
    expect(entry.trim()).toBe('export {};')
  })
})
