import type { PluginSimple } from '@mdit/helper'
import { tab } from '@mdit/plugin-tab'
import { stringifyVueProp as stringifyProp } from '@vuepress/helper'
import type { MarkdownEnv } from 'vuepress/markdown'

import { cleanMarkdownEnv } from './cleanMarkdownEnv.js'

/**
 * Markdown-it plugin for code tabs
 *
 * 用于代码选项卡的 Markdown-it 插件
 *
 * @example
 *   import { codeTabs } from '@vuepress/plugin-markdown-tab'
 *
 *   md.use(codeTabs)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const codeTabs: PluginSimple = (md) => {
  tab(md, {
    name: 'code-tabs',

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

      return `<VPCodeTabs :data='${stringifyProp(tabsData)}'${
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
</VPCodeTabs>
`,

    tabOpenRenderer: ({ index }, tokens, tokenIndex) => {
      let foundFence = false

      // Hide all elements except the first fence
      for (let i = tokenIndex + 1; i < tokens.length; i++) {
        const { block, type } = tokens[i]

        if (block) {
          if (type === 'code-tabs_tab_close') break

          if ((type === 'fence' || type === 'import_code') && !foundFence) {
            foundFence = true
            continue
          }

          tokens[i].type = 'code_tab_empty'
          tokens[i].hidden = true
        }
      }

      return `\
<template #tab${index}="{ value, isActive }">
`
    },

    tabCloseRenderer: () => `\
</template>
`,
  })
}
