import type { PluginWithOptions } from '@mdit/helper'
import { container } from '@mdit/plugin-container'
import { encodeData } from '@vuepress/helper'
import type { Token } from 'markdown-it'
import { colors } from 'vuepress/utils'

const echartsRender = (tokens: Token[], index: number): string => {
  const { content, info } = tokens[index]
  const rawInfo = info.trim()
  // `info` is `echarts:title`, and the title itself may contain colons, so
  // only split the first one off
  const titleIndex = rawInfo.indexOf(':')
  const title = titleIndex === -1 ? '' : rawInfo.slice(titleIndex + 1).trim()

  return `<ECharts config="${encodeData(content)}"${
    title ? ` title="${encodeURIComponent(title)}"` : ''
  }></ECharts>`
}

export interface EChartsPluginOptions {
  /**
   * Allow executing custom scripts inside ECharts blocks.
   *
   * 允许在 ECharts 块内执行自定义脚本。
   *
   * @default false
   */
  allowScripts?: boolean

  /**
   * Allow all scripts to be executed inside ECharts blocks.
   *
   * 允许在 ECharts 块内执行所有脚本。
   *
   * @default false
   */
  allowAll?: boolean

  /**
   * List of files allowed to execute scripts inside ECharts blocks.
   *
   * 允许在 ECharts 块内执行脚本的文件列表。
   *
   * @default new Set()
   */
  allowList?: Set<string>
}

/**
 * ECharts markdown-it plugin
 *
 * ECharts markdown-it 插件
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const echarts: PluginWithOptions<EChartsPluginOptions> = (
  md,
  options,
) => {
  const { allowScripts, allowAll, allowList = new Set() } = options ?? {}

  const isScriptAllowed = (filePathRelative: string): boolean =>
    Boolean(allowScripts) &&
    (allowAll === true || allowList.has(filePathRelative))

  // Handle ```echarts blocks
  const { fence } = md.renderer.rules

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const { info } = tokens[index]
    const [realInfo] = info.split(':', 2)

    if (realInfo === 'echarts') return echartsRender(tokens, index)

    return fence(...args)
  }

  md.renderer.rules.echarts = echartsRender

  container(md, {
    name: 'echarts',

    openRenderer: (tokens, index, _options, env) => {
      const title = tokens[index].info
        .trimStart()
        // 'echarts' length
        .slice(7)
        .trim()

      let config = '{}'
      let isJavaScript = false
      let isInAllowList = false

      const filePathRelative: string = env?.filePathRelative ?? ''

      let nestedDepth = 0

      for (let i = index + 1; i < tokens.length; i++) {
        const { type, content, info } = tokens[i]

        if (type === 'container_echarts_open') {
          // A same-name container nested in this container belongs to the
          // ignored body of the outer chart.
          nestedDepth += 1
        } else if (type === 'container_echarts_close') {
          if (nestedDepth > 0) {
            nestedDepth -= 1
          } else {
            if (isJavaScript && !isInAllowList) {
              // oxlint-disable-next-line no-console
              console.warn(
                `\
${colors.magenta('[echarts]')}: JavaScript in echarts block is found in ${colors.cyan(filePathRelative)}, ${colors.red('it is ignored for security reasons')}.
To enable the chart, you must manually add it to allowlist, see https://ecosystem.vuejs.press/plugins/markdown/markdown-chart/echarts.html#with-scripts for details.
`,
              )
              tokens[i].hidden = true
            }
            break
          }
        } else if (type === 'fence' && nestedDepth === 0) {
          if (info === 'json') {
            config = content
          } else if (info === 'js' || info === 'javascript') {
            config = content
            isJavaScript = true

            isInAllowList = isScriptAllowed(filePathRelative)
          }
        }

        // Hide every token of the container body. Tokens such as the
        // paragraph markers around plain text have no content, but they must
        // be hidden as well, otherwise they render as empty <p> tags.
        tokens[i].type = 'echarts_empty'
        tokens[i].hidden = true
      }

      if (isJavaScript && !isInAllowList) return ''

      return `<ECharts config="${encodeData(config)}"${
        title ? ` title="${encodeURIComponent(title)}"` : ''
      }${isJavaScript ? ' type="js"' : ''}>`
    },
    closeRenderer: (tokens, index) =>
      tokens[index].hidden ? '' : '</ECharts>',
  })
}
