import {
  addViteOptimizeDepsExclude,
  addViteOptimizeDepsInclude,
  addViteSsrExternal,
  addViteSsrNoExternal,
  deepAssign,
  isArray,
} from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'

import type {
  MermaidDiagramId,
  MermaidInstallStatus,
} from '../shared/mermaid.js'
import { MERMAID_DIAGRAM_PACKAGES } from '../shared/mermaid.js'
import {
  chartjs,
  echarts,
  flowchart,
  markmap,
  mermaid,
  plantuml,
} from './markdown-it-plugins/index.js'
import type { MarkdownChartPluginOptions } from './options.js'
import { prepareConfigFile } from './prepareConfigFile.js'
import { PLUGIN_NAME, createIsInstalled, isInstalled, logger } from './utils.js'

declare module 'vuepress/markdown' {
  interface MarkdownOptions {
    chart?: MarkdownChartPluginOptions
  }
}

/**
 * Markdown chart plugin
 *
 * Markdown 图表插件
 *
 * @example
 *   import { markdownChartPlugin } from '@vuepress/plugin-markdown-chart'
 *
 *   export default {
 *     plugins: [
 *       markdownChartPlugin({
 *         chartjs: true,
 *         echarts: true,
 *         flowchart: true,
 *         markmap: true,
 *         mermaid: true,
 *         plantuml: true,
 *       }),
 *     ],
 *   }
 */
export const markdownChartPlugin =
  (options: MarkdownChartPluginOptions = {}): Plugin =>
  (app) => {
    const mergedOptions = deepAssign({}, app.options.markdown.chart, options)
    app.options.markdown.chart = mergedOptions

    if (app.env.isDebug) logger.info('Options:', mergedOptions)

    const getStatus = (
      key: keyof MarkdownChartPluginOptions,
      pkgs: string[] = [],
    ): boolean => {
      const enabled = Boolean(mergedOptions[key])
      const pkgInstalled = pkgs.every((pkg) =>
        isInstalled(pkg, Boolean(mergedOptions[key])),
      )

      return enabled && pkgInstalled
    }

    const isAppInstalled = createIsInstalled(app.dir.source())
    const mermaidEnabled = Boolean(mergedOptions.mermaid)
    let mermaidStatus: MermaidInstallStatus | undefined

    if (mermaidEnabled) {
      if (isAppInstalled('mermaid')) {
        mermaidStatus = { full: true }
      } else if (isAppInstalled('@mermaid-js/mermaid-base')) {
        const diagrams = (
          Object.entries(MERMAID_DIAGRAM_PACKAGES) as [
            MermaidDiagramId,
            string,
          ][]
        )
          .filter(([, pkg]) => isAppInstalled(pkg))
          .map(([id]) => id)

        mermaidStatus = { full: false, diagrams }
      } else {
        logger.error(
          'Package mermaid or @mermaid-js/mermaid-base is not installed, please install it manually!',
        )
      }
    }

    const status = {
      chartjs: getStatus('chartjs', ['chart.js']),
      echarts: getStatus('echarts', ['echarts']),
      flowchart: getStatus('flowchart', ['flowchart.ts']),
      markmap: getStatus('markmap', [
        '@markmap/parse',
        '@markmap/toolbar',
        '@markmap/view',
      ]),
      mermaid: mermaidEnabled && Boolean(mermaidStatus),
    }

    // Math support in markmap labels needs two extra packages. They stay
    // optional, so a site that does not use math does not install MathJax.
    //
    // markmap 标签中的数学公式需要额外两个包。它们是可选的，不需要公式的站点无需安装 MathJax。
    const markmapMathInstalled =
      status.markmap &&
      isInstalled('@markmap/plugin-math', false) &&
      isInstalled('@markmap/render', false)

    return {
      name: PLUGIN_NAME,

      extendsMarkdown: (md) => {
        const {
          DANGEROUS_ALLOW_SCRIPT_EXECUTION,
          DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST,
        } = mergedOptions

        const scriptOptions = {
          allowScripts: DANGEROUS_ALLOW_SCRIPT_EXECUTION ?? false,
          allowAll: DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST === '*',
          allowList: new Set<string>(
            isArray(DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST)
              ? DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST.map((file) => {
                  const result = file
                    // normalize `\` to `/` on Windows
                    .replaceAll('\\', '/')
                    // remove any leading slash
                    .replace(/^\//u, '')

                  // ensure markdown extension
                  return result.endsWith('.md') ? result : `${result}.md`
                })
              : [],
          ),
        }

        if (status.chartjs) md.use(chartjs, scriptOptions)
        if (status.echarts) md.use(echarts, scriptOptions)
        if (status.flowchart) md.use(flowchart)
        if (isArray(mergedOptions.plantuml))
          md.use(plantuml, mergedOptions.plantuml)
        else if (mergedOptions.plantuml) md.use(plantuml)
        if (status.markmap) md.use(markmap)
        if (status.mermaid) md.use(mermaid)
      },

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, [
          '@vuepress/helper',
          'fflate',
        ])

        if (status.chartjs) {
          addViteOptimizeDepsExclude(
            bundlerOptions,
            app,
            'chart.js/auto/auto.mjs',
          )
          addViteSsrExternal(bundlerOptions, app, 'chart.js')
        }

        if (status.echarts) {
          addViteOptimizeDepsExclude(bundlerOptions, app, 'echarts')
          addViteSsrExternal(bundlerOptions, app, 'echarts')
        }

        if (status.flowchart) {
          addViteOptimizeDepsExclude(bundlerOptions, app, 'flowchart.ts')
          addViteSsrExternal(bundlerOptions, app, 'flowchart.ts')
        }

        if (status.markmap) {
          addViteOptimizeDepsInclude(bundlerOptions, app, [
            '@markmap/parse',
            '@markmap/toolbar',
            '@markmap/view',
          ])
          addViteSsrExternal(bundlerOptions, app, [
            '@markmap/parse',
            '@markmap/toolbar',
            '@markmap/view',
          ])

          if (markmapMathInstalled) {
            addViteOptimizeDepsInclude(bundlerOptions, app, [
              '@markmap/plugin-math',
              '@markmap/render',
            ])
            addViteSsrExternal(bundlerOptions, app, [
              '@markmap/plugin-math',
              '@markmap/render',
            ])
          }
        }

        if (status.mermaid && mermaidStatus) {
          const mermaidPackages = mermaidStatus.full
            ? [
                'mermaid',
                '@mermaid-js/mermaid-base',
                ...Object.values(MERMAID_DIAGRAM_PACKAGES),
              ]
            : [
                '@mermaid-js/mermaid-base',
                ...mermaidStatus.diagrams.map(
                  (id) => MERMAID_DIAGRAM_PACKAGES[id],
                ),
              ]

          addViteOptimizeDepsExclude(bundlerOptions, app, mermaidPackages)
          addViteSsrExternal(bundlerOptions, app, mermaidPackages)
        }
      },

      clientConfigFile: () =>
        prepareConfigFile(app, status, markmapMathInstalled, mermaidStatus),
    }
  }
