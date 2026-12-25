import type {
  RspackPluginInstance,
  TransformResult,
  UnpluginFactory,
  VitePlugin,
  WebpackPluginInstance,
} from 'unplugin'
import {
  createRspackPlugin,
  createVitePlugin,
  createWebpackPlugin,
} from 'unplugin'

import { transformAssets } from './transformAssets.js'
import type { ReplacementRule } from './types.js'
import { createAssetPattern } from './utils.js'

/**
 * Options of the replace-assets bundler plugins
 *
 * 资源替换打包器插件的选项
 */
export interface ReplaceAssetsFactoryOptions {
  /**
   * Replacement rules
   *
   * 替换规则
   */
  rules: ReplacementRule[]

  /**
   * Site base path
   *
   * 站点 base 路径
   */
  base: string
}

const replaceAssetsFactory: UnpluginFactory<ReplaceAssetsFactoryOptions> = (
  options,
  meta,
) => {
  const pattern = createAssetPattern('/[^/]')
  return {
    name: 'vuepress:replace-assets',
    enforce: meta?.framework === 'vite' ? 'pre' : undefined,
    transform: {
      filter: {
        id: {
          exclude: [/node_modules/u, /\.json(?:$|\?)/u, /\.html?$/u],
        },
      },
      handler(code, id): TransformResult {
        return transformAssets(code, pattern, options, id)
      },
    },
  }
}

/**
 * Create the Vite plugin that replaces assets
 *
 * 创建用于替换资源的 Vite 插件
 *
 * @returns A factory that accepts the options and returns the Vite plugin /
 *   接收选项并返回 Vite 插件的工厂函数
 */
export const createVitePluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => VitePlugin | VitePlugin[] = () => createVitePlugin(replaceAssetsFactory)

/**
 * Create the webpack plugin that replaces assets
 *
 * 创建用于替换资源的 webpack 插件
 *
 * @returns A factory that accepts the options and returns the webpack plugin /
 *   接收选项并返回 webpack 插件的工厂函数
 */
export const createWebpackPluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => WebpackPluginInstance = () => createWebpackPlugin(replaceAssetsFactory)

/**
 * Create the Rspack plugin that replaces assets
 *
 * 创建用于替换资源的 Rspack 插件
 *
 * @returns A factory that accepts the options and returns the Rspack plugin /
 *   接收选项并返回 Rspack 插件的工厂函数
 */
export const createRspackPluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => RspackPluginInstance = () => createRspackPlugin(replaceAssetsFactory)
