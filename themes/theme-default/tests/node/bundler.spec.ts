import { describe, expect, it } from 'vitest'
import type { App, BundlerOptions } from 'vuepress/core'

import { defaultTheme } from '../../src/node/index.js'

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

describe('default theme', () => {
  it('should bundle @vuepress/helper and @vuepress/theme-helper in SSR', async () => {
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await defaultTheme().extendsBundlerOptions?.(
      bundlerOptions,
      createViteApp(),
    )

    const noExternal = bundlerOptions.viteOptions?.ssr?.noExternal

    expect(noExternal).toContain('@vuepress/helper')
    expect(noExternal).toContain('@vuepress/theme-helper')
  })
})
