import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { watermarkPlugin } from '../../src/node/index.js'
import type { WatermarkPluginOptions } from '../../src/node/index.js'
import { logger } from '../../src/node/logger.js'

/**
 * Resolve the plugin object for a given environment
 *
 * The plugin only logs its options in debug mode, so the environment flags are
 * stubbed instead of building a whole test app.
 *
 * @param options - The plugin options to resolve
 * @param isDebug - Whether the environment is in debug mode
 * @returns The resolved plugin object
 */
const resolvePlugin = (
  options: WatermarkPluginOptions = {},
  isDebug = false,
): PluginObject =>
  (watermarkPlugin(options) as (app: App) => PluginObject)({
    env: { isDebug },
  } as App)

describe('watermark plugin', () => {
  it('should include `enabled` in the debug options log', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      const options: WatermarkPluginOptions = {
        enabled: false,
        watermarkOptions: { content: 'Watermark Text' },
      }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should not log the options outside debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      resolvePlugin({ enabled: false })

      expect(infoSpy).not.toHaveBeenCalled()
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should keep the define values of `enabled` and `watermarkOptions`', () => {
    expect(resolvePlugin().define).toStrictEqual({
      __WM_GLOBAL__: true,
      __WM_OPTIONS__: {},
    })

    expect(
      resolvePlugin({ enabled: false, watermarkOptions: { content: 'Text' } })
        .define,
    ).toStrictEqual({
      __WM_GLOBAL__: false,
      __WM_OPTIONS__: { content: 'Text' },
    })
  })
})
