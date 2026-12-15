import { describe, expect, it } from 'vitest'
import type { App, BundlerOptions, ThemeObject } from 'vuepress/core'

import { classicTheme } from '../../src/node/index.js'

interface ViteBundlerOptionsLike {
  viteOptions?: {
    optimizeDeps?: {
      exclude?: string[]
    }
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

describe('classic theme', () => {
  it('should bundle @vuepress/helper and @vuepress/theme-helper in SSR', async () => {
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}
    const theme: ThemeObject = classicTheme()

    await theme.extendsBundlerOptions?.(bundlerOptions, createViteApp())

    const noExternal = bundlerOptions.viteOptions?.ssr?.noExternal
    const exclude = bundlerOptions.viteOptions?.optimizeDeps?.exclude

    expect(noExternal).toContain('@vuepress/helper')
    expect(noExternal).toContain('@vuepress/theme-helper')
    // the theme alias must still be excluded from dependency optimization
    expect(exclude).toContain('@theme')
  })
})
