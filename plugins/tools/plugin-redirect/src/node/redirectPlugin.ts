import {
  addViteSsrNoExternal,
  getFullLocaleConfig,
  getModulePath,
} from '@vuepress/helper'
import type { PluginFunction } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { ensureRootHomePage } from './ensureRootHomePage.js'
import {
  generateAutoLocaleRedirectFiles,
  generateRedirectFiles,
} from './generate/index.js'
import { getRedirectBehaviorConfig } from './getRedirectLocaleConfig.js'
import { getRedirectMap } from './getRedirectMap.js'
import { handleRedirectTo } from './handleRedirectTo.js'
import { redirectLocaleInfo } from './locales.js'
import { PLUGIN_NAME, logger } from './logger.js'
import type { RedirectPluginOptions } from './types/index.js'

const __dirname = import.meta.dirname

/**
 * Redirect plugin
 *
 * 重定向插件
 *
 * Generate redirect files for the configured redirect map, and optionally
 * redirect visitors to their preferred locale.
 *
 * 为配置的重定向映射生成重定向文件，并可将访问者重定向到其首选语言。
 *
 * @example
 *   import { redirectPlugin } from '@vuepress/plugin-redirect'
 *
 *   export default {
 *     plugins: [
 *       redirectPlugin({
 *         config: {
 *           '/foo.html': '/bar.html',
 *         },
 *         switchLocale: 'modal',
 *         autoLocale: true,
 *         localeConfig: {
 *           '/': ['en-US', 'en'],
 *           '/zh/': ['zh-CN', 'zh'],
 *         },
 *       }),
 *     ],
 *   }
 */
export const redirectPlugin =
  (options: RedirectPluginOptions = {}): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const behaviorConfig = getRedirectBehaviorConfig(app, options)
    let redirectMap: Record<string, string> | null = null

    return {
      name: PLUGIN_NAME,

      alias: {
        '@vuepress/plugin-redirect/component':
          options.switchLocale === 'modal'
            ? path.resolve(__dirname, '../client/components/RedirectModal.js')
            : options.switchLocale === 'popup'
              ? path.resolve(__dirname, '../client/components/RedirectPopup.js')
              : getModulePath('@vuepress/helper/noopComponent', import.meta),
      },

      define: {
        __REDIRECT_COMPONENT__:
          options.switchLocale === 'modal' || options.switchLocale === 'popup',
        __REDIRECT_CONFIG__: behaviorConfig,
        __REDIRECT_DIRECT__: options.switchLocale === 'direct',
        __REDIRECT_LOCALES__:
          options.switchLocale === 'modal' || options.switchLocale === 'popup'
            ? getFullLocaleConfig({
                app,
                name: PLUGIN_NAME,
                config: options.locales,
                default: redirectLocaleInfo,
              })
            : {},
      },

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      extendsPage: (page) => {
        handleRedirectTo(page, app)
      },

      onInitialized: async () => {
        redirectMap = getRedirectMap(app, options)

        if (app.env.isDebug) logger.info('Redirect Map:', redirectMap)

        if (options.autoLocale && app.env.isDev) await ensureRootHomePage(app)
      },

      onPrepared: async () => {
        await app.writeTemp(
          'redirect/map.js',
          `\
export const redirectMap = ${
            app.env.isDev ? JSON.stringify(redirectMap, null, 2) : '{}'
          };
`,
        )
        // clean redirectMap reference in dev server
        if (app.env.isDev) redirectMap = null
      },

      onGenerated: async () => {
        await generateRedirectFiles(app, redirectMap!)
        if (options.autoLocale)
          await generateAutoLocaleRedirectFiles(app, behaviorConfig)
      },

      clientConfigFile: path.join(__dirname, '../client/config.js'),
    }
  }
