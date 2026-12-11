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

export interface ReplaceAssetsFactoryOptions {
  rules: ReplacementRule[]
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

export const createVitePluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => VitePlugin | VitePlugin[] = () => createVitePlugin(replaceAssetsFactory)

export const createWebpackPluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => WebpackPluginInstance = () => createWebpackPlugin(replaceAssetsFactory)

export const createRspackPluginReplaceAssets: () => (
  options: ReplaceAssetsFactoryOptions,
) => RspackPluginInstance = () => createRspackPlugin(replaceAssetsFactory)
