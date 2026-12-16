import type { PluginSimple } from '@mdit/helper'
import { tab } from '@mdit/plugin-tab'
import { stringifyVueProp as stringifyProp } from '@vuepress/helper'
import type { MarkdownEnv } from 'vuepress/markdown'

import { cleanMarkdownEnv } from './cleanMarkdownEnv.js'

/**
 * Markdown-it plugin for tabs
 *
 * 用于选项卡的 Markdown-it 插件
 *
 * @example
 *   import { tabs } from '@vuepress/plugin-markdown-tab'
 *
 *   md.use(tabs)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const tabs: PluginSimple = (md) => {
  tab(md, {
    name: 'tabs',

    openRenderer: ({ active, data }, tokens, index, _options, env) => {
      const meta = tokens[index].meta ?? {}
      const titles = data.map(({ title }) =>
        md.renderInline(title, cleanMarkdownEnv((env ?? {}) as MarkdownEnv)),
      )
      const tabsData = data.map((item) => {
        // The default id must be the plain title: the rendered HTML would be
        // decoded by the HTML parser before Vue compiles the expression.
        const { id = item.title } = item

        return { id }
      })

      return `\
<VPTabs :data='${stringifyProp(tabsData)}'${
        active === -1 ? '' : ` :active="${active}"`
      }${meta.id ? ` tab-id="${md.utils.escapeHtml(meta.id as string)}"` : ''}>
${titles
  .map(
    (title, titleIndex) => `\
<template #title${titleIndex}="{ value, isActive }">${title}</template>
`,
  )
  .join('')}\
`
    },

    closeRenderer: () => `\
</VPTabs>
`,

    tabOpenRenderer: ({ index }) =>
      `\
<template #tab${index}="{ value, isActive }">
`,

    tabCloseRenderer: () => `\
</template>
`,
  })
}
