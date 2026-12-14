import { Logger, addViteSsrNoExternal } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type {
  SharePluginOptions,
  ShareServiceOptions,
} from '../shared/index.js'
import { AVAILABLE_SERVICES, getShareServices } from './services/index.js'

const PLUGIN_NAME = '@vuepress/plugin-share'

const logger = new Logger(PLUGIN_NAME)

const __dirname = import.meta.dirname

/**
 * Collect all share services available to the client
 *
 * Every built-in service is included, so that a component can select any of
 * them, while the configured services only decide the default buttons. A
 * configured service overrides the built-in one with the same name, so that a
 * custom service can replace a built-in one.
 *
 * 收集客户端可用的所有分享服务
 *
 * 所有内置服务都会被包含，以便组件选择任意一个，而配置的服务只决定默认按钮。同名时配置的服务会覆盖内置服务，因此自定义服务可以替换内置服务。
 *
 * @param defaultServices - Configured services / 配置的服务
 * @param options - Plugin options / 插件配置
 * @returns All available share services / 所有可用的分享服务
 */
const resolveShareServices = (
  defaultServices: ShareServiceOptions[],
  options: SharePluginOptions,
): ShareServiceOptions[] => {
  const services = new Map<string, ShareServiceOptions>()

  // The X user name is applied here as well, because the `x` service can be
  // rendered on a page even when it is not one of the configured services
  for (const service of getShareServices({
    services: AVAILABLE_SERVICES,
    xUserName: options.xUserName,
  }))
    services.set(service.name, service)

  for (const service of defaultServices) services.set(service.name, service)

  return [...services.values()]
}

/**
 * VuePress share plugin
 *
 * It registers the global `Share` component and provides the configured share
 * services to it.
 *
 * VuePress 分享插件
 *
 * 它会注册全局 `Share` 组件，并向组件提供配置好的分享服务。
 *
 * @example
 *   import { sharePlugin } from '@vuepress/plugin-share'
 *
 *   export default {
 *     plugins: [
 *       sharePlugin({
 *         services: ['x', 'qq', 'weibo'],
 *       }),
 *     ],
 *   }
 *
 * @param options - Plugin options / 插件配置
 * @returns VuePress plugin / VuePress 插件
 */
export const sharePlugin =
  (options: SharePluginOptions = {}): Plugin =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    /**
     * The services are resolved once, so that every bundler config (client and
     * server) reuses the same result instead of resolving them again.
     *
     * 分享服务只解析一次，客户端与服务端的 bundler 配置会复用同一份结果，而不会重复解析。
     */
    const defaultServices = getShareServices(options)
    const services = resolveShareServices(defaultServices, options)

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __SHARE_DEFAULT_SERVICES__: defaultServices.map(({ name }) => name),
        __SHARE_SERVICES__: services,
      }),

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
