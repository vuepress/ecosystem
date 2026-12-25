import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { mediumZoomPlugin } from '../../src/node/index.js'
import type { MediumZoomPluginOptions } from '../../src/node/index.js'
import { logger } from '../../src/node/logger.js'

/**
 * Resolve the plugin object for a given environment
 *
 * The plugin only logs its options in debug mode, so the environment flags are
 * stubbed instead of building a whole test app.
 *
 * 按给定环境解析插件对象
 *
 * 插件只在调试模式下输出配置，因此这里用桩环境代替完整的测试应用。
 *
 * @param options - The plugin options to resolve / 待解析的插件配置
 * @param isDebug - Whether the environment is in debug mode / 环境是否处于调试模式
 * @returns The resolved plugin object / 解析得到的插件对象
 */
const resolvePlugin = (
  options: MediumZoomPluginOptions = {},
  isDebug = false,
): PluginObject =>
  mediumZoomPlugin(options)({
    env: { isDebug },
  } as App)

describe('medium-zoom plugin', () => {
  it('should define the default selector and empty zoom options', async () => {
    const app = await createTestApp({ plugins: [mediumZoomPlugin()] })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__MZ_SELECTOR__).toBe(
        '[vp-content] > img, [vp-content] :not(a) > img',
      )
      expect(defines.__MZ_ZOOM_OPTIONS__).toStrictEqual({})
    } finally {
      app.cleanup()
    }
  })

  it('should define the selector and the zoom options given in Node', async () => {
    const app = await createTestApp({
      plugins: [
        mediumZoomPlugin({
          selector: 'img.zoomable',
          zoomOptions: { margin: 10 },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__MZ_SELECTOR__).toBe('img.zoomable')
      expect(defines.__MZ_ZOOM_OPTIONS__).toStrictEqual({ margin: 10 })
    } finally {
      app.cleanup()
    }
  })

  it('should log the options in debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      // The default options are resolved after the log, so the raw ones are logged
      const options: MediumZoomPluginOptions = { selector: 'img.zoomable' }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should not log the options outside debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      resolvePlugin()

      expect(infoSpy).not.toHaveBeenCalled()
    } finally {
      infoSpy.mockRestore()
    }
  })
})
