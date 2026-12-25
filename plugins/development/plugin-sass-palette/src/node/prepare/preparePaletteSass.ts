import type { App } from 'vuepress/core'

import { getFileUrl, getIdPrefix } from '../utils.js'

export interface PreparePaletteOptions {
  id: string
  defaultPalette?: string
  generator: string
  userPalette: string
}

export const preparePaletteSass = (
  app: App,
  { id, defaultPalette, generator, userPalette }: PreparePaletteOptions,
): Promise<string> =>
  app.writeTemp(
    `sass-palette/${getIdPrefix(id)}palette.scss`,
    `\
${defaultPalette ? `@import "${getFileUrl(defaultPalette)}";` : ''}
@import "${getFileUrl(userPalette)}";
@import "${getFileUrl(generator)}";
`,
  )
