import { describe, expect, it } from 'vitest'
import type { App, Bundler, BundlerOptions } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { oramaPlugin } from '../src/node/index.js'
import { emptyTheme } from './__fixtures__/theme/empty.js'

const source = path.resolve(import.meta.dirname, './__fixtures__/src')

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
    dir: { source: () => source },
    env: { isDebug: false, isDev: false },
    options: { bundler: { name: '@vuepress/bundler-vite' } },
  }) as unknown as App

const app = createBuildApp({
  bundler: {} as Bundler,
  source,
  theme: emptyTheme,
})

await app.init()

describe('orama plugin', () => {
  it('should bundle @vuepress/helper and @vuepress/search-helper in SSR', async () => {
    const plugin = oramaPlugin()(app)
    const bundlerOptions: BundlerOptions & ViteBundlerOptionsLike = {}

    await plugin.extendsBundlerOptions?.(bundlerOptions, createViteApp())

    const noExternal = bundlerOptions.viteOptions?.ssr?.noExternal

    expect(noExternal).toContain('@vuepress/helper')
    expect(noExternal).toContain('@vuepress/search-helper')
  })
})
