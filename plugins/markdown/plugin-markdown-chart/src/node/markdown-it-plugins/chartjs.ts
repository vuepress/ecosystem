import type { PluginWithOptions } from '@mdit/helper'
import { container } from '@mdit/plugin-container'
import { encodeData } from '@vuepress/helper'
import { colors } from 'vuepress/utils'

export interface ChartJSPluginOptions {
  /**
   * Allow executing custom scripts inside Chart.js blocks.
   *
   * 允许在 Chart.js 块内执行自定义脚本。
   *
   * @default false
   */
  allowScripts?: boolean

  /**
   * Allow all scripts to be executed inside Chart.js blocks.
   *
   * 允许在 Chart.js 块内执行所有脚本。
   *
   * @default false
   */
  allowAll?: boolean

  /**
   * List of files allowed to execute scripts inside Chart.js blocks.
   *
   * 允许在 Chart.js 块内执行脚本的文件列表。
   *
   * @default new Set()
   */
  allowList?: Set<string>
}

/**
 * Chart.js markdown-it plugin
 *
 * Chart.js markdown-it 插件
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const chartjs: PluginWithOptions<ChartJSPluginOptions> = (
  md,
  options,
) => {
  const { allowScripts, allowAll, allowList = new Set() } = options ?? {}

  const isScriptAllowed = (filePathRelative: string): boolean =>
    Boolean(allowScripts) &&
    (allowAll === true || allowList.has(filePathRelative))

  container(md, {
    name: 'chartjs',
    openRenderer: (tokens, index, _options, env) => {
      const title = tokens[index].info
        .trimStart()
        // "chartjs" length
        .slice(7)
        .trim()

      let config = '{}'
      let isJavaScript = false
      let isInAllowList = false

      const filePathRelative: string = env?.filePathRelative ?? ''

      let nestedDepth = 0

      for (let i = index + 1; i < tokens.length; i++) {
        const { type, content, info } = tokens[i]

        if (type === 'container_chartjs_open') {
          // A same-name container nested in this container belongs to the
          // ignored body of the outer chart.
          nestedDepth += 1
        } else if (type === 'container_chartjs_close') {
          if (nestedDepth > 0) {
            nestedDepth -= 1
          } else {
            if (isJavaScript && !isInAllowList) {
              // oxlint-disable-next-line no-console
              console.warn(
                `\
${colors.magenta('chartjs')}: JavaScript in Chart.js block is found in ${colors.cyan(filePathRelative)}, ${colors.red('it is ignored for security reasons')}.
To enable the chart, you must manually add it to allowlist, see https://ecosystem.vuejs.press/plugins/markdown/markdown-chart/chartjs.html#syntax for details.
`,
              )
              tokens[i].hidden = true
            }
            break
          }
        } else if (type === 'fence' && nestedDepth === 0) {
          if (info === 'json') {
            config = encodeData(content)
          } else if (info === 'js' || info === 'javascript') {
            config = encodeData(content)
            isJavaScript = true

            isInAllowList = isScriptAllowed(filePathRelative)
          }
        }

        // Hide every token of the container body. Tokens such as the
        // paragraph markers around plain text have no content, but they must
        // be hidden as well, otherwise they render as empty <p> tags.
        tokens[i].type = 'chartjs_empty'
        tokens[i].hidden = true
      }

      if (isJavaScript && !isInAllowList) return ''

      return `<ChartJS config="${config}"${
        title ? ` title="${encodeURIComponent(title)}"` : ''
      }${isJavaScript ? ' type="js"' : ''}>`
    },
    closeRenderer: (tokens, index) =>
      tokens[index].hidden ? '' : '</ChartJS>',
  })
}
