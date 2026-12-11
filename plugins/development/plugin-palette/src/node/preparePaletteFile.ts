import type { App } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import type { PalettePluginOptions } from './palettePlugin.js'

/**
 * Prepare palette file
 *
 * 准备调色板文件
 *
 * Write the import code of the user palette file (if it exists) to the temp
 * palette file.
 *
 * 将用户调色板文件的引入代码（如果存在）写入临时调色板文件。
 *
 * @example
 *   const palettePath = await preparePaletteFile(app, {
 *     userPaletteFile: '.vuepress/styles/palette.scss',
 *     tempPaletteFile: 'styles/palette.scss',
 *     importCode: (filePath) => `@forward 'file:///${filePath}';\n`,
 *   })
 *
 * @param app - VuePress app instance / VuePress 应用实例
 * @param options - Options for preparing the palette file / 准备调色板文件的选项
 * @returns File path of the generated palette file / 生成的调色板文件路径
 */
export const preparePaletteFile = async (
  app: App,
  {
    userPaletteFile,
    tempPaletteFile,
    importCode,
  }: Pick<
    Required<PalettePluginOptions>,
    'importCode' | 'tempPaletteFile' | 'userPaletteFile'
  >,
): Promise<string> => {
  const userPalette = app.dir.source(userPaletteFile)

  let content = ''

  if (await fs.pathExists(userPalette)) content += importCode(userPalette)

  return app.writeTemp(tempPaletteFile, content)
}
