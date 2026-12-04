import type { WebpackBundlerOptions } from '@vuepress/bundler-webpack'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import { configWebpack } from '../../src/node/bundler/webpack/configWebpack.js'

type WebpackConfig = Parameters<
  NonNullable<WebpackBundlerOptions['configureWebpack']>
>[0]

const createApp = (name: string): App =>
  ({ options: { bundler: { name } } }) as unknown as App

describe(configWebpack, () => {
  it('should wrap the original configureWebpack and forward its return value', () => {
    const newConfig = {} as WebpackConfig
    const originalConfigure = vi.fn<
      (
        config: WebpackConfig,
        isServer: boolean,
        isBuild: boolean,
      ) => WebpackConfig
    >(() => newConfig)
    const configure =
      vi.fn<
        (config: WebpackConfig, isServer: boolean, isBuild: boolean) => void
      >()
    const bundlerOptions: WebpackBundlerOptions = {
      configureWebpack: originalConfigure,
    }

    configWebpack(
      bundlerOptions,
      createApp('@vuepress/bundler-webpack'),
      configure,
    )

    const { configureWebpack: wrapped } = bundlerOptions
    const config = {} as WebpackConfig
    const result = wrapped?.(config, false, true)

    expect(result).toBe(newConfig)
    expect(originalConfigure).toHaveBeenCalledWith(config, false, true)
    expect(configure.mock.calls[0]?.[0]).toBe(newConfig)
    expect(configure.mock.calls[0]?.slice(1)).toStrictEqual([false, true])
  })

  it('should do nothing for other bundlers', () => {
    const configure =
      vi.fn<
        (config: WebpackConfig, isServer: boolean, isBuild: boolean) => void
      >()
    const bundlerOptions: WebpackBundlerOptions = {}

    configWebpack(
      bundlerOptions,
      createApp('@vuepress/bundler-rspack'),
      configure,
    )

    expect(bundlerOptions.configureWebpack).toBeUndefined()
    expect(configure).not.toHaveBeenCalled()
  })
})
