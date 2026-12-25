import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App, BundlerOptions, PluginObject } from 'vuepress/core'

import { backToTopPlugin } from '../../src/node/index.js'
import { logger } from '../../src/node/logger.js'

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

describe('back to top plugin', () => {
  it('should log the options through the plugin logger in debug mode', async () => {
    const info = vi.spyOn(logger, 'info').mockImplementation(() => {})

    const app = await createTestApp({
      debug: true,
      plugins: [backToTopPlugin({ threshold: 200 })],
    })

    try {
      // the log prefix comes from the plugin logger, which names the plugin
      expect(info).toHaveBeenCalledWith('Options', { threshold: 200 })
    } finally {
      info.mockRestore()
      app.cleanup()
    }
  })

  it('should bundle @vuepress/helper instead of externalizing it in SSR', async () => {
    const app = createViteApp()
    const plugin = (backToTopPlugin() as (app: App) => PluginObject)(app)
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions.viteOptions?.ssr?.noExternal).toContain(
      '@vuepress/helper',
    )
  })
})
