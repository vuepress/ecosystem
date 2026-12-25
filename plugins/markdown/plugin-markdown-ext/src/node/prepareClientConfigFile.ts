import { getModulePath } from '@vuepress/helper'
import type { App } from 'vuepress'

import type { MarkdownExtPluginOptions } from './options.js'
import { PLUGIN_NAME } from './utils.js'

export const prepareClientConfigFile = (
  app: App,
  {
    gfm,
    footnote,
    tasklist,
  }: Pick<MarkdownExtPluginOptions, 'footnote' | 'gfm' | 'tasklist'>,
): Promise<string> =>
  app.writeTemp(
    `markdown-ext/config.js`,
    `\
    ${(footnote ?? gfm) ? `import "${getModulePath(`${PLUGIN_NAME}/footnote.css`, import.meta)}"\n` : ''}\
    ${(tasklist ?? gfm) ? `import "${getModulePath(`${PLUGIN_NAME}/tasklist.css`, import.meta)}"\n` : ''}\
`,
  )
