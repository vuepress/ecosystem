import { container } from '@mdit/plugin-container'
import type { Plugin, PluginObject } from 'vuepress/core'
import type { MarkdownEnv } from 'vuepress/markdown'
import { ensureLeadingSlash, resolveLocalePath } from 'vuepress/shared'
import { colors, logger } from 'vuepress/utils'

import type { MarkdownContainerPluginOptions } from './options.js'

type ClearMarkdownEnv = MarkdownEnv & {
  references?: unknown
}

const cleanMarkdownEnv = (env: ClearMarkdownEnv): ClearMarkdownEnv => ({
  filePath: env.filePath,
  filePathRelative: env.filePathRelative,
  base: env.base,
  references: env.references,
})

/**
 * Create markdown container plugin
 *
 * 创建 markdown 容器插件
 *
 * @example
 *   import { markdownContainerPlugin } from '@vuepress/plugin-markdown-container'
 *
 *   markdownContainerPlugin({
 *     type: 'tip',
 *     locales: {
 *       '/': { defaultInfo: 'TIP' },
 *       '/zh/': { defaultInfo: '提示' },
 *     },
 *   })
 */
export const markdownContainerPlugin = ({
  // plugin options
  type,
  after,
  before,
  locales,

  // raw options for the container plugin
  validate,
  marker,
  render: renderOptions,
}: MarkdownContainerPluginOptions): Plugin => {
  const plugin: PluginObject = {
    name: '@vuepress/plugin-markdown-container',
    multiple: true,
  }

  // `type` option is required
  if (!type) {
    logger.warn(`[${plugin.name}] ${colors.magenta('type')} option is required`)
    return plugin
  }

  plugin.extendsMarkdown = (md) => {
    let render = renderOptions

    // if `render` option is not specified
    // use `before` and `after` to generate render function
    if (!render) {
      // a custom render place function receives the unrendered info
      const renderPlaceBefore =
        before !== undefined && after !== undefined ? before : undefined
      const renderPlaceAfter = renderPlaceBefore ? after : undefined

      // token info stack
      const infoStack: string[] = []

      render = (tokens, index, _, env = {}): string => {
        const token = tokens[index]

        if (token.nesting === 1) {
          // `before` tag

          // resolve info (title)
          let info = token.info.trim().slice(type.length).trim()
          const hasExplicitInfo = Boolean(info)

          if (!info) {
            // locale
            const { filePathRelative } = env
            const relativePath = ensureLeadingSlash(filePathRelative ?? '')

            const localeData = locales
              ? (locales[resolveLocalePath(locales, relativePath)] ?? {})
              : {}

            info = localeData.defaultInfo || type.toUpperCase()
          }

          // push the info to stack
          infoStack.push(info)

          if (renderPlaceBefore) return renderPlaceBefore(info)

          const title = hasExplicitInfo
            ? md.renderInline(info, cleanMarkdownEnv(env))
            : md.utils.escapeHtml(info)

          return `<div class="custom-container ${md.utils.escapeHtml(type)}">${
            title ? `<p class="custom-container-title">${title}</p>` : ''
          }\n`
        }

        // `after` tag

        // pop the info from stack
        const info = infoStack.pop() || ''

        return renderPlaceAfter ? renderPlaceAfter(info) : '</div>\n'
      }
    }

    // use @mdit/plugin-container
    md.use(container, {
      name: type,
      marker,
      validate,
      openRenderer: render,
      closeRenderer: render,
    })
  }

  return plugin
}
