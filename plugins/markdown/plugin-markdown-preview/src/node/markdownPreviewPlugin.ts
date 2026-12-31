import {
  addViteSsrNoExternal,
  deepAssign,
  getFullLocaleConfig,
} from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { previewLocaleInfo } from './locales.js'
import type { MarkdownPreviewPluginOptions } from './options.js'
import { preview } from './preview.js'

declare module 'vuepress/markdown' {
  interface MarkdownOptions {
    preview?: MarkdownPreviewPluginOptions
  }
}

const PLUGIN_NAME = '@vuepress/plugin-markdown-preview'

const __dirname = import.meta.dirname

/**
 * Markdown preview plugin
 *
 * Markdown 预览插件
 *
 * @example
 *   import { markdownPreviewPlugin } from '@vuepress/plugin-markdown-preview'
 *
 *   export default {
 *     plugins: [markdownPreviewPlugin()],
 *   }
 */
export const markdownPreviewPlugin =
  (options: MarkdownPreviewPluginOptions = {}): Plugin =>
  (app) => {
    const mergedOptions = deepAssign({}, app.options.markdown.preview, options)
    app.options.markdown.preview = mergedOptions

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __PREVIEW_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          default: previewLocaleInfo,
          config: mergedOptions.locales,
        }),
      }),

      extendsMarkdown: (md) => {
        md.use(preview)
      },

      extendsBundlerOptions: (bundlerOptions, bundlerApp) => {
        addViteSsrNoExternal(bundlerOptions, bundlerApp, '@vuepress/helper')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
