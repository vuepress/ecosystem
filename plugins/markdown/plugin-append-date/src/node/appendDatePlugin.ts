import type { GitPluginPageData } from '@vuepress/plugin-git'
import type { Page, PluginObject } from 'vuepress/core'

import { appendDateToPage } from './appendDate.js'
import { isGitPluginEnabled } from './checkGitPlugin.js'
import { PLUGIN_NAME } from './logger.js'
import { normalizeAppendDateOptions } from './normalizeOptions.js'
import type { AppendDatePluginOptions } from './options.js'

/**
 * Append date plugin
 *
 * 追加日期插件
 *
 * @example
 *   import { appendDatePlugin } from '@vuepress/plugin-append-date'
 *
 *   export default {
 *     plugins: [
 *       appendDatePlugin({
 *         key: 'date',
 *         format: 'date',
 *       }),
 *     ],
 *   }
 */
export const appendDatePlugin = (
  options: AppendDatePluginOptions = {},
): PluginObject => {
  // Normalize once so a fallback warning is logged only once instead of once
  // per page
  const resolvedOptions = normalizeAppendDateOptions(options)

  return {
    name: PLUGIN_NAME,

    onInitialized: async (app) => {
      if (isGitPluginEnabled(app)) {
        await Promise.all(
          (app.pages as Page<GitPluginPageData>[]).map((page) =>
            appendDateToPage(resolvedOptions, page),
          ),
        )
      }
    },
  }
}
