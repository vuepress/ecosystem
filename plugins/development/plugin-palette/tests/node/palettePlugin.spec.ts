import path from 'node:path'

import { createTestApp } from '@vuepress/test-utils'
import type { FSWatcher } from 'chokidar'
import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { palettePlugin } from '../../src/node/index.js'

const createViteApp = (): App =>
  ({
    options: { bundler: { name: '@vuepress/bundler-vite' } },
  }) as unknown as App

describe('plugin-palette > node > palettePlugin', () => {
  it('should provide the palette alias', async () => {
    const app = await createTestApp()

    try {
      expect(
        (palettePlugin() as PluginObject).alias as (
          app: App,
          isServer: boolean,
        ) => Record<string, string>,
      ).toBeTypeOf('function')

      expect(
        (
          (palettePlugin() as PluginObject).alias as (
            app: App,
            isServer: boolean,
          ) => Record<string, string>
        )(app, false),
      ).toStrictEqual({
        '@vuepress/plugin-palette/palette': app.dir.temp('styles/palette.css'),
      })
      expect(
        (
          (palettePlugin({ preset: 'sass' }) as PluginObject).alias as (
            app: App,
            isServer: boolean,
          ) => Record<string, string>
        )(app, false),
      ).toStrictEqual({
        '@vuepress/plugin-palette/palette': app.dir.temp('styles/palette.scss'),
      })
    } finally {
      app.cleanup()
    }
  })

  it('should prepare the palette file', async () => {
    const userPaletteFile = '.vuepress/styles/palette.css'
    const app = await createTestApp({
      files: { [userPaletteFile]: ':root { --vp-c-brand: #3451b2; }\n' },
    })

    try {
      const plugin = palettePlugin() as PluginObject

      await plugin.onPrepared?.(app)

      await expect(
        fs.readFile(app.dir.temp('styles/palette.css'), 'utf-8'),
      ).resolves.toBe(`@import '${app.dir.source(userPaletteFile)}';\n`)
    } finally {
      app.cleanup()
    }
  })

  it('should regenerate the palette file when the palette file changes', async () => {
    const userPaletteFile = '.vuepress/styles/palette.css'
    const app = await createTestApp()
    const watchers: FSWatcher[] = []

    try {
      const plugin = palettePlugin() as PluginObject
      const palettePath = app.dir.source(userPaletteFile)
      const tempPaletteFile = app.dir.temp('styles/palette.css')

      await plugin.onPrepared?.(app)
      await fs.ensureDir(path.dirname(palettePath))

      void plugin.onWatched?.(app, watchers, () => Promise.resolve())

      await Promise.all(
        watchers.map(
          (watcher) =>
            new Promise<void>((resolve) => {
              watcher.once('ready', resolve)
            }),
        ),
      )

      await fs.writeFile(palettePath, ':root { --vp-c-brand: #3451b2; }\n')

      await vi.waitFor(
        async () => {
          await expect(fs.readFile(tempPaletteFile, 'utf-8')).resolves.toBe(
            `@import '${palettePath}';\n`,
          )
        },
        { timeout: 5000 },
      )

      await fs.remove(palettePath)

      await vi.waitFor(
        async () => {
          await expect(fs.readFile(tempPaletteFile, 'utf-8')).resolves.toBe('')
        },
        { timeout: 5000 },
      )
    } finally {
      await Promise.all(watchers.map((watcher) => watcher.close()))
      app.cleanup()
    }
  })

  it('should silence the sass import deprecation for the sass preset', async () => {
    const app = createViteApp()
    const bundlerOptions: Record<string, unknown> = {}
    const plugin = palettePlugin({ preset: 'sass' }) as PluginObject

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions).toMatchObject({
      viteOptions: {
        css: {
          preprocessorOptions: {
            sass: { silenceDeprecations: ['import'] },
            scss: { silenceDeprecations: ['import'] },
          },
        },
      },
    })
  })

  const bundlerChains = {
    '@vuepress/bundler-rspack': 'chainRspack',
    '@vuepress/bundler-webpack': 'chainWebpack',
  } as const

  it.each(Object.entries(bundlerChains))(
    'should silence the sass import deprecation for %s',
    async (bundlerName: string, chainKey: 'chainWebpack' | 'chainRspack') => {
      const results: Record<string, unknown>[] = []
      const createChainConfig = (): Record<string, unknown> => ({
        module: {
          rule: (): Record<string, unknown> => ({
            use: (): Record<string, unknown> => ({
              tap: (
                // oxlint-disable-next-line promise/prefer-await-to-callbacks
                callback: (
                  loaderOptions: Record<string, unknown>,
                ) => Record<string, unknown>,
              ): void => {
                results.push(
                  // oxlint-disable-next-line promise/prefer-await-to-callbacks
                  callback({
                    sassOptions: { silenceDeprecations: ['legacy-js-api'] },
                  }),
                )
              },
            }),
          }),
        },
      })
      const bundlerOptions: Record<string, unknown> = {}
      const app = {
        options: { bundler: { name: bundlerName } },
      } as unknown as App
      const plugin = palettePlugin({ preset: 'sass' }) as PluginObject

      await plugin.extendsBundlerOptions?.(bundlerOptions, app)

      const chain = bundlerOptions[chainKey]

      expect(chain).toBeTypeOf('function')

      const runChain = chain as (
        config: unknown,
        isServer: boolean,
        isBuild: boolean,
      ) => void

      runChain(createChainConfig(), false, false)

      expect(results).toStrictEqual([
        {
          sassOptions: { silenceDeprecations: ['import', 'legacy-js-api'] },
        },
      ])
    },
  )

  it('should keep bundler options untouched for non-sass presets', async () => {
    const app = createViteApp()
    const bundlerOptions: Record<string, unknown> = {}
    const plugin = palettePlugin() as PluginObject

    await plugin.extendsBundlerOptions?.(bundlerOptions, app)

    expect(bundlerOptions).toStrictEqual({})
  })
})
