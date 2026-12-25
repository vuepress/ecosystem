import type { App } from 'vuepress/core'

import { getFileUrl, getIdPrefix } from '../utils.js'

export const prepareConfigSass = (
  app: App,
  id: string,
  defaultConfig: string,
  userConfig: string,
): Promise<string> =>
  app.writeTemp(
    `sass-palette/${getIdPrefix(id)}config.scss`,
    `\
@import "${getFileUrl(defaultConfig)}";
@import "${getFileUrl(userConfig)}";
`,
  )
