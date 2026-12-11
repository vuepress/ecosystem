import { addViteConfig, chainRspack, chainWebpack } from '@vuepress/helper'
import { watch } from 'chokidar'
import type { Plugin } from 'vuepress/core'

import { preparePaletteFile } from './preparePaletteFile.js'
import { presetOptions } from './presetOptions.js'

interface SassLoaderOptions extends Record<string, unknown> {
  sassOptions?: {
    silenceDeprecations?: string[]
    [key: string]: unknown
  }
}

/**
 * Options of `@vuepress/plugin-palette`
 *
 * `@vuepress/plugin-palette` 插件配置项
 */
export interface PalettePluginOptions {
  /**
   * Preset of the palette
   *
   * 调色板预设
   *
   * @default 'css'
   */
  preset?: 'css' | 'less' | 'sass' | 'stylus'

  /**
   * File path of the user palette file, relative to source directory
   *
   * The default value depends on the `preset` option:
   *
   * - `css`: `.vuepress/styles/palette.css`
   * - `less`: `.vuepress/styles/palette.less`
   * - `sass`: `.vuepress/styles/palette.scss`
   * - `stylus`: `.vuepress/styles/palette.styl`
   *
   * 用户调色板文件的路径，相对于源文件目录
   *
   * 默认值取决于 `preset` 选项：
   *
   * - `css`：`.vuepress/styles/palette.css`
   * - `less`：`.vuepress/styles/palette.less`
   * - `sass`：`.vuepress/styles/palette.scss`
   * - `stylus`：`.vuepress/styles/palette.styl`
   *
   * @default Determined by the `preset` option
   */
  userPaletteFile?: string

  /**
   * File path of the generated palette temp file, relative to temp directory
   *
   * The default value depends on the `preset` option:
   *
   * - `css`: `styles/palette.css`
   * - `less`: `styles/palette.less`
   * - `sass`: `styles/palette.scss`
   * - `stylus`: `styles/palette.styl`
   *
   * 生成的调色板临时文件的路径，相对于临时文件目录
   *
   * 默认值取决于 `preset` 选项：
   *
   * - `css`：`styles/palette.css`
   * - `less`：`styles/palette.less`
   * - `sass`：`styles/palette.scss`
   * - `stylus`：`styles/palette.styl`
   *
   * @default Determined by the `preset` option
   */
  tempPaletteFile?: string

  /**
   * Function to generate import code
   *
   * The default function depends on the `preset` option.
   *
   * 生成引入代码的函数
   *
   * 默认函数取决于 `preset` 选项。
   *
   * @default Determined by the `preset` option
   */
  importCode?: (filePath: string) => string
}

/**
 * Create a palette plugin
 *
 * 创建调色板插件
 *
 * @example
 *   import { palettePlugin } from '@vuepress/plugin-palette'
 *
 *   export default {
 *     plugins: [
 *       palettePlugin({
 *         preset: 'sass',
 *       }),
 *     ],
 *   }
 */
export const palettePlugin = ({
  preset = 'css',
  userPaletteFile = presetOptions[preset].userPaletteFile,
  tempPaletteFile = presetOptions[preset].tempPaletteFile,
  importCode = presetOptions[preset].importCode,
}: PalettePluginOptions = {}): Plugin => ({
  name: '@vuepress/plugin-palette',

  alias: (app) => ({
    '@vuepress/plugin-palette/palette': app.dir.temp(tempPaletteFile),
  }),

  extendsBundlerOptions: (bundlerOptions, app) => {
    if (preset !== 'sass') return

    // silent import deprecation for vite
    addViteConfig(bundlerOptions, app, {
      css: {
        preprocessorOptions: {
          sass: {
            silenceDeprecations: ['import'],
          },
          scss: {
            silenceDeprecations: ['import'],
          },
        },
      },
    })
    // silent import deprecation for webpack
    chainWebpack(bundlerOptions, app, (webpackOptions) => {
      webpackOptions.module
        .rule('scss')
        .use('sass-loader')
        .tap((loaderOptions) => {
          const tapOptions = loaderOptions as SassLoaderOptions

          return {
            ...tapOptions,
            sassOptions: {
              ...tapOptions.sassOptions,
              silenceDeprecations: [
                'import',
                ...(tapOptions.sassOptions?.silenceDeprecations ?? []),
              ],
            },
          }
        })
    })
    chainRspack(bundlerOptions, app, (rspackOptions) => {
      rspackOptions.module
        .rule('scss')
        .use('sass-loader')
        .tap((loaderOptions) => {
          const tapOptions = loaderOptions as SassLoaderOptions

          return {
            ...tapOptions,
            sassOptions: {
              ...tapOptions.sassOptions,
              silenceDeprecations: [
                'import',
                ...(tapOptions.sassOptions?.silenceDeprecations ?? []),
              ],
            },
          }
        })
    })
  },

  onPrepared: async (app) => {
    await preparePaletteFile(app, {
      userPaletteFile,
      tempPaletteFile,
      importCode,
    })
  },

  onWatched: (app, watchers) => {
    const paletteWatcher = watch(userPaletteFile, {
      cwd: app.dir.source(),
      ignoreInitial: true,
    })

    const handlePaletteChange = (): void => {
      void preparePaletteFile(app, {
        userPaletteFile,
        tempPaletteFile,
        importCode,
      })
    }

    paletteWatcher.on('add', handlePaletteChange)
    paletteWatcher.on('unlink', handlePaletteChange)

    watchers.push(paletteWatcher)
  },
})
