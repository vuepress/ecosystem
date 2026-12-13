import { describe, expect, it, vi } from 'vitest'

import { getDefine } from '../../src/node/getDefine.js'
import type { PDFLocaleData } from '../../src/shared/index.js'

const { installed } = vi.hoisted(() => ({ installed: new Set<string>() }))

vi.mock(import('../../src/node/utils.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    isInstalled: (pkg: string): boolean => installed.has(pkg),
  }
})

/**
 * Report the given packages as installed until the returned callback runs
 *
 * 在返回的回调执行前把给定包报告为已安装
 *
 * @param packages - Packages to report as installed / 需要报告为已安装的包
 * @returns Callback that restores the previous state / 恢复原状态的回调
 */
const useInstalled = (packages: string[]): (() => void) => {
  for (const pkg of packages) installed.add(pkg)

  return () => {
    for (const pkg of packages) installed.delete(pkg)
  }
}

const PDF_LOCALES: PDFLocaleData[] = [
  {
    code: 'zh-CN',
    name: '简体中文',
    translations: { 'common.close': '关闭' },
  },
]

describe(getDefine, () => {
  it('should define nothing without options', () => {
    // the client falls back to its own defaults, so an empty plugin config
    // must not inject any global
    expect(getDefine({})).toStrictEqual({})
  })

  it('should define the default Artplayer options', () => {
    const restore = useInstalled(['dashjs', 'hls.js', 'mpegts.js'])

    try {
      const define = getDefine({ artplayer: true })

      // the player is usable without any option, and the three switches are
      // on by default so the controls a user expects are there
      expect(define.ART_PLAYER_OPTIONS).toStrictEqual({
        fullscreen: true,
        playbackRate: true,
        setting: true,
      })

      // every adaptive streaming library is optional, so the client can only
      // know whether to provide those sources through these flags
      expect(define.DASHJS_INSTALLED).toBe(true)
      expect(define.HLS_JS_INSTALLED).toBe(true)
      expect(define.MPEGTS_JS_INSTALLED).toBe(true)
    } finally {
      restore()
    }
  })

  it('should report the adaptive streaming packages that are missing', () => {
    // the flags must come from the availability check instead of an assumption,
    // otherwise a client imports a package that is not installed
    const define = getDefine({ artplayer: true })

    expect(define.DASHJS_INSTALLED).toBe(false)
    expect(define.HLS_JS_INSTALLED).toBe(false)
    expect(define.MPEGTS_JS_INSTALLED).toBe(false)
  })

  it('should merge a custom Artplayer config over the defaults', () => {
    const define = getDefine({
      artplayer: { fullscreen: false, playbackRate: false, theme: '#f00' },
    })

    // the site config wins over the defaults, so a page can turn a control off
    // without losing the other defaults
    expect(define.ART_PLAYER_OPTIONS).toStrictEqual({
      fullscreen: false,
      playbackRate: false,
      setting: true,
      theme: '#f00',
    })
  })

  it('should define nothing when Artplayer is disabled', () => {
    const restore = useInstalled(['dashjs', 'hls.js', 'mpegts.js'])

    try {
      // a disabled player must not ship its options or the flags of the
      // streaming libraries, even when those libraries are installed
      expect(getDefine({ artplayer: false })).toStrictEqual({})
    } finally {
      restore()
    }
  })

  it('should define the default PDF options', () => {
    const define = getDefine({ pdf: true })

    // `pdfLocales` replaces the built-in locales of the viewer, so it must be
    // an empty list rather than undefined when it is not configured
    expect(define.PDF_OPTIONS).toStrictEqual({})
    expect(define.PDF_LOCALES).toStrictEqual([])
  })

  it('should pass the PDF config and the locales through', () => {
    const define = getDefine({ pdf: { log: true }, pdfLocales: PDF_LOCALES })

    // the viewer config is forwarded as-is, the plugin does not merge any
    // default of its own into it
    expect(define.PDF_OPTIONS).toStrictEqual({ log: true })
    expect(define.PDF_LOCALES).toStrictEqual(PDF_LOCALES)
  })

  it('should not define PDF options when the viewer is disabled', () => {
    // `pdfLocales` only configures the viewer, so it must not inject the
    // locales on its own when the viewer is not registered
    expect(getDefine({ pdf: false, pdfLocales: PDF_LOCALES })).toStrictEqual({})
  })
})
