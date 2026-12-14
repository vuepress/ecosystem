import { describe, expect, it, onTestFinished, vi } from 'vitest'
import type { MockInstance } from 'vitest'

import { logger } from '../../src/node/logger.js'
import {
  getEnabledComponents,
  getHlsVideoElement,
} from '../../src/node/utils.js'

const { missing } = vi.hoisted(() => ({ missing: new Set<string>() }))

// Mock the availability check at its source, so both `isInstalled` and its
// callers inside the module see the same answer
vi.mock(import('@vuepress/helper'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    isModuleAvailable: (module: string, meta: ImportMeta): boolean =>
      !missing.has(module) && actual.isModuleAvailable(module, meta),
  }
})

const useMissing = (packages: string[]): void => {
  for (const pkg of packages) missing.add(pkg)

  onTestFinished(() => {
    for (const pkg of packages) missing.delete(pkg)
  })
}

/**
 * Spy on the warnings of the plugin for the current test
 *
 * 为当前测试监视插件警告
 *
 * @returns The warning spy, restored when the test finishes / 警告间谍，测试结束时恢复
 */
const spyWarn = (): MockInstance<typeof logger.warn> => {
  const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

  onTestFinished(() => {
    warn.mockRestore()
  })

  return warn
}

describe(getEnabledComponents, () => {
  it('should enable no component by default', () => {
    expect(getEnabledComponents({})).toStrictEqual([])
  })

  it('should enable the components of the embed players', () => {
    expect(
      getEnabledComponents({ embeds: ['bilibili', 'youtube'] }),
    ).toStrictEqual(['BiliBiliEmbed', 'YouTubeEmbed'])
  })

  it('should enable the components of the top level options', () => {
    // a player is enabled by its option alone, the component name is the one
    // the client config and the link syntax look up
    expect(
      getEnabledComponents({
        artplayer: true,
        pdf: true,
        videojs: true,
        videojsAudio: true,
      }),
    ).toStrictEqual(['ArtPlayer', 'PDFViewer', 'VideoPlayer', 'AudioPlayer'])
  })

  it('should enable the components of the Video.js providers', () => {
    expect(
      getEnabledComponents({ videojsProviders: ['youtube', 'spotify'] }),
    ).toStrictEqual(['YouTubePlayer', 'SpotifyPlayer'])
  })

  it('should enable a component once even when several options ask for it', () => {
    // the providers are listed from their own option, and a duplicated provider
    // must not register the same component twice
    expect(
      getEnabledComponents({
        videojs: true,
        videojsProviders: ['youtube', 'youtube'],
      }),
    ).toStrictEqual(['VideoPlayer', 'YouTubePlayer'])
  })

  it('should skip a component whose package is missing', () => {
    const warn = spyWarn()

    useMissing(['artplayer'])

    // a site that did not install `artplayer` must still get its other
    // components, and the skipped one has to be reported once
    expect(
      getEnabledComponents({ artplayer: true, videojs: true }),
    ).toStrictEqual(['VideoPlayer'])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      'Component ArtPlayer is skipped, because artplayer is not installed.',
    )
  })

  it('should report every missing package of a component', () => {
    const warn = spyWarn()

    useMissing(['@videojs/youtube-video'])

    // a provider needs the player and its own package, so the warning has to
    // name the package the user actually has to install
    expect(
      getEnabledComponents({ videojsProviders: ['youtube'] }),
    ).toStrictEqual([])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      'Component YouTubePlayer is skipped, because @videojs/youtube-video is not installed.',
    )
  })
})

describe(getHlsVideoElement, () => {
  it('should use hlsjs-video when it is asked for and installed', () => {
    // the package check is what decides between the two elements, asking for
    // `hlsjs` alone must not break a site that skipped the optional package
    expect(getHlsVideoElement('hlsjs')).toBe('hlsjs-video')
  })

  it('should fall back to hls-video when hlsjs-video is missing', () => {
    useMissing(['@videojs/hlsjs-video'])

    expect(getHlsVideoElement('hlsjs')).toBe('hls-video')
  })

  it('should use hls-video without the hlsjs option', () => {
    expect(getHlsVideoElement(true)).toBe('hls-video')
    expect(getHlsVideoElement(undefined)).toBe('hls-video')
  })
})
