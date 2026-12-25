import {
  addCustomElement,
  addViteSsrNoExternal,
  deepAssign,
} from '@vuepress/helper'
import type { App, Plugin } from 'vuepress/core'

import { codeTree as codeTreePlugin } from './codeTree/codeTree.js'
import { embedCodeTree } from './codeTree/embedCodeTree.js'
import type { CodeTreeEnv } from './codeTree/renderCodeTree.js'
import { PLUGIN_NAME } from './constants.js'
import {
  ICONIFY_ICON,
  isFileIconEnhancementAvailable,
  prepareFileIconEntry,
} from './fileIcons/iconify.js'
import { fileTree as fileTreePlugin } from './fileTree.js'
import type { MarkdownFileTreePluginOptions } from './options.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'

declare module 'vuepress/markdown' {
  interface MarkdownOptions {
    fileTree?: MarkdownFileTreePluginOptions
  }
}

/**
 * Markdown File Tree Plugin
 *
 * This plugin renders a directory structure in VuePress, either from Markdown
 * unordered lists (file tree), or from the code blocks of several files (code
 * tree).
 *
 * Markdown 文件树插件
 *
 * 该插件在 VuePress 中渲染目录结构，既可以来自 Markdown 无序列表（文件树）， 也可以来自多个文件的代码块（代码树）。
 *
 * @example
 *   import { markdownFileTreePlugin } from '@vuepress/plugin-markdown-file-tree'
 *
 *   export default {
 *     plugins: [
 *       markdownFileTreePlugin({
 *         fileTree: true,
 *         codeTree: { height: '400px' },
 *       }),
 *     ],
 *   }
 */
export const markdownFileTreePlugin =
  (options: MarkdownFileTreePluginOptions = {}): Plugin =>
  (app: App) => {
    const mergedOptions = deepAssign({}, app.options.markdown.fileTree, options)
    app.options.markdown.fileTree = mergedOptions

    const fileTreeEnabled = mergedOptions.fileTree ?? false
    const codeTreeEnabled = Boolean(mergedOptions.codeTree)
    const codeTreeOptions =
      typeof mergedOptions.codeTree === 'object' ? mergedOptions.codeTree : {}
    // The icons are an optional enhancement, which needs the Iconify web
    // component and the icon set package, and the built-in icons are rendered
    // when either of them is missing
    const icons = isFileIconEnhancementAvailable()

    // Skip every hook when neither feature is enabled
    if (!fileTreeEnabled && !codeTreeEnabled) return { name: PLUGIN_NAME }

    const plugin: Plugin = {
      name: PLUGIN_NAME,

      extendsMarkdown: (md) => {
        if (fileTreeEnabled) md.use(fileTreePlugin, { icons })

        if (codeTreeEnabled) {
          md.use(codeTreePlugin, { ...codeTreeOptions, icons })
          md.use(embedCodeTree, app, { ...codeTreeOptions, icons })
        }
      },

      clientConfigFile: () =>
        prepareClientConfigFile(app, mergedOptions, icons),
    }

    // Only the embedded code tree reads files from the source directory
    if (codeTreeEnabled) {
      plugin.extendsPage = (page) => {
        const { codeTreeFiles = [] } = page.markdownEnv as CodeTreeEnv

        if (codeTreeFiles.length) page.deps.push(...codeTreeFiles)
      }
    }

    if (icons) {
      plugin.extendsBundlerOptions = (bundlerOptions) => {
        // The icons are registered by the generated entry, which imports the
        // Iconify web component, so it has to be bundled by the SSR build
        addViteSsrNoExternal(bundlerOptions, app, [ICONIFY_ICON])
        addCustomElement(bundlerOptions, app, ICONIFY_ICON)
      }

      plugin.onPrepared = async () => {
        await prepareFileIconEntry(app)
      }
    }

    return plugin
  }
