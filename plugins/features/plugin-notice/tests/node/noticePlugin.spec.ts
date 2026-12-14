import { describe, expect, it } from 'vitest'
import type { App, BundlerOptions, PluginObject } from 'vuepress/core'

import { noticePlugin } from '../../src/node/index.js'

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

describe('notice plugin', () => {
  it('should bundle @vuepress/helper instead of externalizing it in SSR', async () => {
    const app = createViteApp()
    const plugin = (noticePlugin({ config: [] }) as (app: App) => PluginObject)(
      app,
    )
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions.viteOptions?.ssr?.noExternal).toContain(
      '@vuepress/helper',
    )
  })
})
