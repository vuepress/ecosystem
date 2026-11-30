import {
  addCustomElement,
  addViteOptimizeDepsExclude,
  addViteOptimizeDepsInclude,
  addViteSsrExternal,
  addViteSsrNoExternal,
  getFullLocaleConfig,
  isModuleAvailable,
} from '@vuepress/helper'
import type { PluginFunction } from 'vuepress/core'

import { getAlias, getProviderPackage } from './getProvider.js'
import { walineLocalesInfo } from './locales.js'
import type { CommentPluginOptions, WalinePluginOptions } from './options.js'
import { CLIENT_FOLDER, PLUGIN_NAME, logger } from './utils.js'

/**
 * Split the Waline locales out of the comment options
 *
 * The locales are resolved into the `WALINE_LOCALES` define, so they must not
 * be injected into the client options a second time. The options of the user
 * are never mutated: VuePress runs the `define` hook once per bundle (server
 * and client), and the custom locales must be resolved on every call.
 *
 * 从评论选项中分离出 Waline 本地化配置
 *
 * 本地化配置会被解析为 `WALINE_LOCALES` define，因此不应再次注入客户端选项。 不会修改用户传入的选项：VuePress
 * 会为服务端与客户端产物各运行一次 `define` 钩子，自定义本地化配置必须在每次调用时都能解析。
 *
 * @param options - Comment plugin options / 评论插件选项
 * @returns The Waline locales and a copy of the client options without them /
 *   Waline 本地化配置，以及不含本地化配置的客户端选项副本
 */
const splitWalineLocales = (
  options: CommentPluginOptions,
): [
  locales: WalinePluginOptions['locales'],
  clientOptions: Record<string, unknown>,
] => {
  if (options.provider === 'Waline') {
    const { locales, ...clientOptions } = options

    return [locales, clientOptions]
  }

  return [undefined, { ...options }]
}

/**
 * VuePress comment plugin
 *
 * VuePress 评论插件
 *
 * @example
 *   import { commentPlugin } from '@vuepress/plugin-comment'
 *
 *   export default {
 *     plugins: [
 *       commentPlugin({
 *         provider: 'Waline',
 *         serverURL: 'https://waline.example.com',
 *       }),
 *     ],
 *   }
 */
export const commentPlugin =
  (options: CommentPluginOptions): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const pkg = getProviderPackage(options.provider)

    if (pkg && !isModuleAvailable(pkg, import.meta)) {
      logger.error(
        `Package ${pkg} is not installed, please install it manually!`,
      )

      return {
        name: PLUGIN_NAME,

        // avoid runtime error when including define function in client config
        define: {
          __COMMENT_OPTIONS__: {},
        },
      }
    }

    return {
      name: PLUGIN_NAME,

      alias: getAlias(options),

      define: () => {
        const [locales, clientOptions] = splitWalineLocales(options)

        const result: Record<string, unknown> = {
          __COMMENT_OPTIONS__: clientOptions,
        }

        // special handling for Waline locales
        if (options.provider === 'Waline') {
          result.WALINE_LOCALES = getFullLocaleConfig({
            app,
            name: 'waline',
            default: walineLocalesInfo,
            config: locales,
          })
          result.WALINE_META = options.metaIcon ?? true
        }

        return result
      },

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        // oxlint-disable-next-line typescript/switch-exhaustiveness-check, default-case
        switch (options.provider) {
          case 'Artalk': {
            addViteOptimizeDepsExclude(
              bundlerOptions,
              app,
              'artalk/dist/Artalk.mjs',
            )
            addViteSsrExternal(bundlerOptions, app, 'artalk')
            break
          }

          case 'Giscus': {
            addCustomElement(bundlerOptions, app, 'GiscusWidget')
            addViteSsrExternal(bundlerOptions, app, 'giscus')
            break
          }

          case 'Twikoo': {
            addViteOptimizeDepsInclude(bundlerOptions, app, 'twikoo')
            addViteSsrExternal(bundlerOptions, app, 'twikoo')
            break
          }

          case 'Waline': {
            addViteOptimizeDepsInclude(bundlerOptions, app, [
              '@waline/client > autosize',
              '@waline/client > recaptcha-v3',
            ])
            addViteOptimizeDepsExclude(bundlerOptions, app, '@waline/client')
            addViteSsrExternal(bundlerOptions, app, '@waline/client')
            break
          }
        }

        addViteSsrNoExternal(bundlerOptions, app, [
          '@vuepress/helper',
          '@vuepress/plugin-comment',
        ])
      },

      clientConfigFile: `${CLIENT_FOLDER}config.js`,
    }
  }
