import {
  Logger,
  addViteSsrNoExternal,
  getFullLocaleConfig,
} from '@vuepress/helper'
import type { Page, PluginFunction } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type {
  CopyrightInfoData,
  CopyrightPluginPageData,
} from '../shared/index.js'
import { copyrightLocaleInfo } from './locales.js'
import type { CopyrightPluginOptions } from './options.js'

const PLUGIN_NAME = '@vuepress/plugin-copyright'

/**
 * Logger of `@vuepress/plugin-copyright`
 *
 * `@vuepress/plugin-copyright` 的日志记录器
 */
export const logger: Logger = new Logger(PLUGIN_NAME)

const __dirname = import.meta.dirname

/**
 * Copyright plugin
 *
 * 版权插件
 *
 * @example
 *   import { copyrightPlugin } from '@vuepress/plugin-copyright'
 *
 *   export default {
 *     plugins: [
 *       copyrightPlugin({
 *         author: 'Your Name',
 *         license: 'MIT',
 *         global: true,
 *       }),
 *     ],
 *   }
 */
export const copyrightPlugin =
  (options: CopyrightPluginOptions = {}): PluginFunction =>
  (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    const {
      canonical,
      author = '',
      authorGetter,
      license = '',
      licenseGetter,
      copyrightGetter,
      disableCopy = false,
      disableSelection = false,
      global = false,
      triggerLength = 100,
      maxLength = 0,
    } = options

    const locales = getFullLocaleConfig({
      app,
      name: PLUGIN_NAME,
      default: copyrightLocaleInfo,
      config: options.locales,
    })

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __COPYRIGHT_OPTIONS__: {
          canonical: canonical || '',
          author: author || '',
          license: license || '',
          global,
          disableCopy,
          disableSelection,
          triggerLength,
          maxLength,
        },
        __COPYRIGHT_LOCALES__: locales,
      }),

      extendsPage: (page: Page<Partial<CopyrightPluginPageData>>) => {
        // The author and license getters take full control of the value, so
        // that returning `null` or an empty string clears the global default
        // instead of falling back to it. A getter returning `undefined` is
        // treated as "no value provided" and keeps the global default.
        const rawAuthor = authorGetter?.(page)
        const rawLicense = licenseGetter?.(page)
        const authorText = rawAuthor === undefined ? author : rawAuthor
        const licenseText = rawLicense === undefined ? license : rawLicense
        const copyright = copyrightGetter?.(page)

        if (copyright) {
          page.data.copyright = copyright
        } else {
          const hasDifferentAuthor = authorText !== author
          const hasDifferentLicense = licenseText !== license

          if (hasDifferentAuthor || hasDifferentLicense) {
            const copyrightInfo: CopyrightInfoData = {}

            if (hasDifferentAuthor) copyrightInfo.author = authorText ?? ''
            if (hasDifferentLicense) copyrightInfo.license = licenseText ?? ''
            page.data.copyright = copyrightInfo
          }
        }
      },

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
