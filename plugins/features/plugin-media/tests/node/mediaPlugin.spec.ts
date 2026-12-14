import { describe, expect, it, vi } from 'vitest'
import type { App, BundlerOptions, PluginObject } from 'vuepress/core'

import { logger } from '../../src/node/logger.js'
import { mediaPlugin } from '../../src/node/mediaPlugin.js'
import type { MediaPluginOptions } from '../../src/node/options.js'

/** Shape of the Vite options that `addViteSsrNoExternal` writes into */
interface ViteBundlerOptionsLike {
  viteOptions?: {
    ssr?: {
      noExternal?: (string | RegExp)[]
    }
  }
}

/**
 * Create an app that reports the Vite bundler
 *
 * The helper only extends the bundler options when the app reports the Vite
 * bundler, so the bundler name has to be stubbed.
 *
 * 创建报告为 Vite 打包器的应用
 *
 * @returns The stubbed VuePress app / 桩 VuePress 应用
 */
const createViteApp = (): App =>
  ({
    env: { isDebug: false },
    options: { bundler: { name: '@vuepress/bundler-vite' } },
  }) as unknown as App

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
  options: MediaPluginOptions = {},
  isDebug = false,
): PluginObject =>
  mediaPlugin(options)({
    env: { isDebug },
  } as App)

describe('media plugin', () => {
  it('should log the options in debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      // A disabled component keeps the availability check out of the way
      const options: MediaPluginOptions = { pdf: false }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should not log the options outside debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      resolvePlugin({ pdf: false })

      expect(infoSpy).not.toHaveBeenCalled()
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should bundle @vuepress/helper instead of externalizing it in SSR', async () => {
    const app = createViteApp()
    const plugin = mediaPlugin({})(app)
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions.viteOptions?.ssr?.noExternal).toContain(
      '@vuepress/helper',
    )
  })
})
