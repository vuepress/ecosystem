import type { PluginSimple } from '@mdit/helper'
import { load } from 'js-yaml'
import type { MarkdownItOptions, RendererRule, Token } from 'markdown-it'
import type { MarkdownEnv } from 'vuepress/markdown'

import { logger } from '../utils.js'
import { stringifyProp } from './utils.js'

/**
 * Valid component name pattern
 *
 * 合法的组件名称模式
 */
const COMPONENT_NAME_PATTERN = /^[A-Za-z][\w.-]*$/u

/**
 * Get component render function
 *
 * 获取组件渲染函数
 *
 * @param name - Component name / 组件名称
 * @returns Render function / 渲染函数
 */
const getComponentRender =
  (name: string): RendererRule =>
  (
    tokens: Token[],
    index: number,
    _options: MarkdownItOptions,
    { filePathRelative }: MarkdownEnv = {},
  ): string => {
    if (!COMPONENT_NAME_PATTERN.test(name)) {
      logger.error(
        `Invalid component name "${name}"${
          filePathRelative ? ` found in ${filePathRelative}` : ''
        }`,
      )

      return ''
    }

    const token = tokens[index]
    const { content } = token

    let config: unknown = null

    if (content.trim().startsWith('{')) {
      try {
        config = JSON.parse(content) as unknown
      } catch {
        // Do nothing
      }
    } else {
      try {
        config = load(content)
      } catch {
        // Do nothing
      }
    }

    if (config && typeof config === 'object' && !Array.isArray(config))
      return `<${name} v-bind='${stringifyProp(config)}' />`

    logger.error(
      `Invalid ${name} config${
        filePathRelative ? ` found in ${filePathRelative}` : ''
      }:
${content}
`,
    )

    return ''
  }

/**
 * Component fence support plugin
 *
 * 组件代码块支持插件
 *
 * @example
 *   import { component } from '@vuepress/plugin-markdown-ext'
 *
 *   md.use(component)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const component: PluginSimple = (md) => {
  // Handle ```component  blocks
  const { fence } = md.renderer.rules

  md.renderer.rules.fence = (...args): string => {
    const [tokens, index] = args
    const { info } = tokens[index]

    const [fenceName, componentName = ''] = info.trim().split(/\s+/u, 2)

    if (fenceName === 'component') {
      const render = getComponentRender(componentName)

      return render(...args)
    }

    return fence(...args)
  }
}
