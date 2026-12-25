import type { RspackBundlerOptions } from '@vuepress/bundler-rspack'
import type { ViteBundlerOptions } from '@vuepress/bundler-vite'
import type {
  SassLoaderOptions,
  WebpackBundlerOptions,
} from '@vuepress/bundler-webpack'
import {
  getBundlerName,
  isFunction,
  isString,
  mergeViteConfig,
} from '@vuepress/helper'
import type { App } from 'vuepress/core'

import { escapeRegExp, getIdPrefix } from './utils.js'

type SassLoaderContext =
  Exclude<SassLoaderOptions['additionalData'], string | undefined> extends (
    content: string,
    loaderContext: infer T,
  ) => string
    ? T
    : never

type RspackSassLoaderContext =
  Exclude<
    NonNullable<RspackBundlerOptions['scss']>['additionalData'],
    string | undefined
  > extends (content: string, loaderContext: infer T) => string
    ? T
    : never

interface ScssModule {
  importStatement: string
  /**
   * Matches an existing `@use` of the module, with or without `as` / `with`
   * clauses, so that it is not injected twice.
   */
  importRegExp: RegExp
  /** Matches a variable reference of the module, e.g. `hope-config.$color`. */
  referenceRegExp: RegExp
}

const createScssModule = (id: string, name: string): ScssModule => {
  const moduleName = `${getIdPrefix(id)}${name}`
  const escapedModuleName = escapeRegExp(moduleName)

  return {
    importStatement: `@use "@sass-palette/${moduleName}";`,
    importRegExp: new RegExp(
      `@use\\s+(["'])@sass-palette\\/${escapedModuleName}\\1`,
      'u',
    ),
    referenceRegExp: new RegExp(`\\b${escapedModuleName}\\.\\$`, 'u'),
  }
}

const createScssModules = (id: string): ScssModule[] => [
  createScssModule(id, 'config'),
  createScssModule(id, 'palette'),
]

const injectScssModules = (content: string, modules: ScssModule[]): string =>
  modules.reduce(
    (result, { importRegExp, importStatement, referenceRegExp }) =>
      referenceRegExp.test(result) && !importRegExp.test(result)
        ? `${importStatement}\n${result}`
        : result,
    content,
  )

const createAdditionalData =
  <Context>(
    modules: ScssModule[],
    additionalData:
      | string
      | ((content: string, loaderContext: Context) => string)
      | undefined,
  ): ((content: string, loaderContext: Context) => string) =>
  (content, loaderContext) =>
    injectScssModules(
      isString(additionalData)
        ? `${additionalData}${content}`
        : isFunction(additionalData)
          ? additionalData(content, loaderContext)
          : content,
      modules,
    )

/**
 * Use "additionalData" to make config and palette modules available in SCSS
 *
 * 使用 "additionalData" 使配置和调色板模块在 SCSS 中可用
 *
 * Injects SCSS config and palette modules into bundler configuration using
 * additionalData option.
 *
 * 使用 additionalData 选项将 SCSS 配置和调色板模块注入到打包器配置中。
 *
 * @param config - VuePress bundler configuration / VuePress 打包器配置
 * @param app - VuePress app instance / VuePress 应用实例
 * @param id - Module identifier for the palette / 调色板的模块标识符
 */
export const injectScssConfigModule = (
  config: unknown,
  app: App,
  id: string,
): void => {
  const bundlerName = getBundlerName(app)
  const modules = createScssModules(id)

  // For vite
  if (bundlerName === 'vite') {
    const viteBundlerConfig = config as ViteBundlerOptions

    const originalAdditionalData =
      viteBundlerConfig.viteOptions?.css?.preprocessorOptions?.scss
        ?.additionalData

    viteBundlerConfig.viteOptions = mergeViteConfig(
      viteBundlerConfig.viteOptions ?? {},
      {
        css: {
          preprocessorOptions: {
            scss: {
              charset: false,
              additionalData: async (
                source: string,
                file: string,
              ): Promise<string> => {
                let originalResult = source

                if (isFunction(originalAdditionalData)) {
                  const result = await originalAdditionalData(source, file)

                  originalResult = isString(result) ? result : result.content
                } else if (isString(originalAdditionalData)) {
                  originalResult = `${originalAdditionalData}${source}`
                }

                return injectScssModules(originalResult, modules)
              },
            },
          },
        },
      },
    )
  }

  // For webpack
  else if (bundlerName === 'webpack') {
    const webpackBundlerConfig = config as WebpackBundlerOptions

    webpackBundlerConfig.scss ??= {}

    webpackBundlerConfig.scss.additionalData =
      createAdditionalData<SassLoaderContext>(
        modules,
        webpackBundlerConfig.scss.additionalData,
      )
  }

  // For rspack
  else if (bundlerName === 'rspack') {
    const rspackBundlerConfig = config as RspackBundlerOptions

    rspackBundlerConfig.scss ??= {}

    rspackBundlerConfig.scss.additionalData =
      createAdditionalData<RspackSassLoaderContext>(
        modules,
        rspackBundlerConfig.scss.additionalData,
      )
  }
}
