import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App, BundlerOptions, PluginFunction } from 'vuepress/core'

import { meilisearchPlugin } from '../../src/node/index.js'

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
 * 创建报告为 Vite 打包器的应用
 *
 * @returns The stubbed VuePress app / 桩 VuePress 应用
 */
const createViteApp = (): App =>
  ({
    env: { isDebug: false, isDev: false },
    options: { bundler: { name: '@vuepress/bundler-vite' } },
  }) as unknown as App

describe('meilisearch plugin', () => {
  it('should bundle @vuepress/helper in SSR', async () => {
    const app = await createTestApp()

    try {
      const plugin = (
        meilisearchPlugin({
          apiKey: 'API_KEY',
          host: 'https://example.com',
          indexUid: 'docs',
        }) as PluginFunction
      )(app)
      const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

      await plugin.extendsBundlerOptions?.(bundlerOptions, createViteApp())

      expect(bundlerOptions.viteOptions?.ssr?.noExternal).toContain(
        '@vuepress/helper',
      )
    } finally {
      app.cleanup()
    }
  })
})
