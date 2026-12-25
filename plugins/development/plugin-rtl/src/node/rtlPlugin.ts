import { addViteSsrNoExternal } from '@vuepress/helper'
import type { PluginObject } from 'vuepress/core'
import { resolveLocalePath } from 'vuepress/shared'
import { path } from 'vuepress/utils'

import { getRtlScript } from './getRtlScript.js'

/**
 * Options for RTL plugin
 *
 * RTL 插件选项
 */
export interface RTLPluginOptions {
  /**
   * RTL locales
   *
   * RTL 语言路径
   *
   * @default ['/']
   */
  locales?: string[]

  /**
   * RTL selector
   *
   * RTL 选择器
   *
   * @default { 'html': { dir: 'rtl' } }
   */
  selector?: {
    [cssSelector: string]: {
      // oxlint-disable-next-line typescript/consistent-indexed-object-style
      [attr: string]: string
    }
  }
}

const __dirname = import.meta.dirname

/**
 * Create RTL plugin
 *
 * 创建 RTL 插件
 *
 * @example
 *   import { rtlPlugin } from '@vuepress/plugin-rtl'
 *
 *   export default {
 *     plugins: [
 *       rtlPlugin({
 *         locales: ['/ar/', '/he/'],
 *         selector: { html: { dir: 'rtl' } },
 *       }),
 *     ],
 *   }
 */
export const rtlPlugin = (options: RTLPluginOptions = {}): PluginObject => {
  const locales = Array.isArray(options.locales) ? options.locales : ['/']
  const selector = options.selector ?? { html: { dir: 'rtl' } }

  return {
    name: '@vuepress/plugin-rtl',

    define: {
      __RTL_LOCALES__: locales,
      __RTL_SELECTOR__: selector,
    },

    extendsBundlerOptions: (bundlerOptions, app) => {
      addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
    },

    extendsPage: (page, app) => {
      // The client resolves the route locale from the decoded route path, so
      // the encoded path of the page has to be decoded as well.
      const localePath = resolveLocalePath(
        app.siteData.locales,
        decodeURI(page.path),
      )

      if (!locales.includes(localePath)) return

      // Apply the direction in the head, so that the first paint of an RTL page
      // is already right-to-left. Other selectors only exist after hydration,
      // so they are still handled by the client side composable.
      page.frontmatter.head = [
        ...(page.frontmatter.head ?? []),
        ['script', {}, getRtlScript(selector)],
      ]
    },

    clientConfigFile: path.join(__dirname, '../client/config.js'),
  }
}
