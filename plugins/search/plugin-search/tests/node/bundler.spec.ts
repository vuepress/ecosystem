import { describe, expect, it } from 'vitest'
import type { App, BundlerOptions } from 'vuepress/core'

import { searchPlugin } from '../../src/node/index.js'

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

describe('search plugin', () => {
  it('should bundle @vuepress/helper in SSR', async () => {
    const app = createViteApp()
    const plugin = searchPlugin()
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions.viteOptions?.ssr?.noExternal).toContain(
      '@vuepress/helper',
    )
  })
})
