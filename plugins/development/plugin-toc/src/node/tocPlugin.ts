import { addViteSsrNoExternal } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { TocPluginOptions } from './options.js'

const __dirname = import.meta.dirname

/**
 * TOC plugin
 *
 * 目录插件
 *
 * @example
 *   import { tocPlugin } from '@vuepress/plugin-toc'
 *
 *   export default {
 *     plugins: [
 *       tocPlugin({
 *         componentName: 'Toc',
 *         headersOptions: {
 *           level: [2, 4],
 *         },
 *         renderOptions: {
 *           containerClass: 'my-toc',
 *           linkClass: 'my-toc-link',
 *         },
 *       }),
 *     ],
 *   }
 */
export const tocPlugin = (options: TocPluginOptions = {}): Plugin => {
  const {
    componentName = 'Toc',
    // oxlint-disable-next-line typescript/no-deprecated
    headerOptions = {},
    // oxlint-disable-next-line typescript/no-deprecated
    defaultPropsOptions,
    // oxlint-disable-next-line typescript/no-deprecated
    propsOptions = {},
    // oxlint-disable-next-line typescript/no-deprecated
    headersOptions = headerOptions,
    renderOptions = defaultPropsOptions ?? propsOptions,
  } = options

  for (const [legacy, replacement] of [
    ['headerOptions', 'headersOptions'],
    ['defaultPropsOptions', 'renderOptions'],
    ['propsOptions', 'renderOptions'],
  ] as const) {
    if (Object.hasOwn(options, legacy)) {
      // oxlint-disable-next-line no-console
      console.warn(
        `[@vuepress/plugin-toc] \`${legacy}\` is deprecated and will be removed in 2.0.0 stable; it stays compatible during the 2.0 rc series. Use \`${replacement}\` instead.`,
      )
    }
  }

  return {
    name: '@vuepress/plugin-toc',

    clientConfigFile: path.resolve(__dirname, '../client/config.js'),

    define: {
      __TOC_COMPONENT_NAME__: componentName,
      __TOC_HEADERS_OPTIONS__: headersOptions,
      __TOC_RENDER_OPTIONS__: renderOptions,
    },

    extendsBundlerOptions: (bundlerOptions, app) => {
      addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
    },
  }
}
