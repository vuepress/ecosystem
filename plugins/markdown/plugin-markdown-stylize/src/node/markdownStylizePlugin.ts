import { align as alignPlugin } from '@mdit/plugin-align'
import { attrs as attrsPlugin } from '@mdit/plugin-attrs'
import { layout as layoutPlugin } from '@mdit/plugin-layout'
import { mark as markPlugin } from '@mdit/plugin-mark'
import { spoiler as spoilerPlugin } from '@mdit/plugin-spoiler'
import { stylize as stylizePlugin } from '@mdit/plugin-stylize'
import type { MarkdownItStylizeConfig } from '@mdit/plugin-stylize'
import { sub as subPlugin } from '@mdit/plugin-sub'
import { sup as supPlugin } from '@mdit/plugin-sup'
import { deepAssign } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import type { MarkdownEnv } from 'vuepress/markdown'
import { isPlainObject } from 'vuepress/shared'

import type { MarkdownStylizePluginOptions } from './options.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'
import { steps as stepsPlugin } from './steps.js'
import { window as windowPlugin } from './window.js'

declare module 'vuepress/markdown' {
  interface MarkdownOptions {
    stylize?: MarkdownStylizePluginOptions
  }
}

/**
 * Markdown stylize plugin
 *
 * Markdown 样式化插件
 *
 * @example
 *   import { markdownStylizePlugin } from '@vuepress/plugin-markdown-stylize'
 *
 *   export default {
 *     plugins: [
 *       markdownStylizePlugin({
 *         align: true,
 *         attrs: true,
 *         mark: true,
 *         layout: true,
 *         spoiler: true,
 *         steps: true,
 *         sub: true,
 *         sup: true,
 *         window: true,
 *       }),
 *     ],
 *   }
 *
 * @param options - Plugin options / 插件选项
 */
export const markdownStylizePlugin =
  (options: MarkdownStylizePluginOptions = {}): Plugin =>
  (app) => {
    const opts = deepAssign({}, app.options.markdown.stylize, options)
    app.options.markdown.stylize = opts
    const {
      attrs,
      align,
      custom,
      layout,
      mark,
      spoiler,
      steps,
      sup,
      sub,
      window: windowContainer,
    } = opts

    return {
      name: '@vuepress/plugin-markdown-stylize',

      extendsMarkdown: (md) => {
        if (custom) {
          md.use(stylizePlugin, {
            config: custom,
            localConfigGetter: (env) =>
              ((env as MarkdownEnv | undefined)?.frontmatter?.stylize as
                | MarkdownItStylizeConfig[]
                | undefined) ?? null,
          })
        }
        if (attrs) md.use(attrsPlugin, isPlainObject(attrs) ? attrs : {})
        if (align) md.use(alignPlugin)
        if (mark) md.use(markPlugin)
        if (spoiler) md.use(spoilerPlugin)
        if (sub) md.use(subPlugin)
        if (sup) md.use(supPlugin)
        if (layout) md.use(layoutPlugin)
        if (steps) md.use(stepsPlugin)
        if (windowContainer) {
          md.use(windowPlugin, {
            style: windowContainer === true ? 'mac' : windowContainer,
          })
        }
      },

      ...(spoiler || steps || windowContainer
        ? {
            clientConfigFile: () =>
              prepareClientConfigFile(app, {
                spoiler,
                steps,
                window: windowContainer,
              }),
          }
        : {}),
    }
  }
