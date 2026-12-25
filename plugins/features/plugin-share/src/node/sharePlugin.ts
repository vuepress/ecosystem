import { Logger, addViteSsrNoExternal } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type {
  SharePluginOptions,
  ShareServiceOptions,
} from '../shared/index.js'
import { DEFAULT_SHARE_SERVICES, getShareServices } from './services/index.js'

const PLUGIN_NAME = '@vuepress/plugin-share'

const logger = new Logger(PLUGIN_NAME)

const __dirname = import.meta.dirname

/**
 * Resolve the names of the services displayed by default
 *
 * A name that is not available in `services` is dropped, and a warning is
 * logged, so that a typo does not silently remove a button.
 *
 * 解析默认显示的分享服务名称
 *
 * 不在 `services` 中可用的名称会被丢弃并记录警告，避免拼写错误悄悄移除按钮。 重复的名称会被去重。
 *
 * @param defaultServices - Default service names / 默认服务名称
 * @param services - Available services / 可用的分享服务
 * @returns Validated default service names / 校验后的默认服务名称
 */
const resolveDefaultServices = (
  defaultServices: string[],
  services: ShareServiceOptions[],
): string[] => {
  const availableNames = new Set(services.map(({ name }) => name))
  const seen = new Set<string>()

  return defaultServices.filter((name) => {
    if (seen.has(name)) return false

    seen.add(name)

    if (availableNames.has(name)) return true

    logger.warn(
      `Service "${name}" in "defaultServices" is not available in "services", so it is ignored.`,
    )

    return false
  })
}

/**
 * VuePress share plugin
 *
 * It registers the global `Share` component and provides the available share
 * services to it.
 *
 * VuePress 分享插件
 *
 * 它会注册全局 `Share` 组件，并向组件提供可用的分享服务。
 *
 * @example
 *   import { sharePlugin } from '@vuepress/plugin-share'
 *
 *   export default {
 *     plugins: [
 *       sharePlugin({
 *         services: ['x', 'qq', 'weibo'],
 *         defaultServices: ['x', 'qq'],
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
    const services = getShareServices(options)
    const defaultServices = resolveDefaultServices(
      options.defaultServices ?? DEFAULT_SHARE_SERVICES,
      services,
    )

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __SHARE_DEFAULT_SERVICES__: defaultServices,
        __SHARE_SERVICES__: services,
      }),

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
