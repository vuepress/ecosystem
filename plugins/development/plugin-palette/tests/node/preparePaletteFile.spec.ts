import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import { fs } from 'vuepress/utils'

import type { PalettePluginOptions } from '../../src/node/index.js'
import { preparePaletteFile, presetOptions } from '../../src/node/index.js'

const presets: {
  content: string
  ext: string
  name: Required<PalettePluginOptions>['preset']
}[] = [
  {
    name: 'css',
    ext: 'css',
    content: ':root { --vp-c-brand: #3451b2; }\n',
  },
  {
    name: 'sass',
    ext: 'scss',
    content: '$vp-c-brand: #3451b2;\n',
  },
  {
    name: 'less',
    ext: 'less',
    content: '@vp-c-brand: #3451b2;\n',
  },
  {
    name: 'stylus',
    ext: 'styl',
    content: 'vp-c-brand = #3451b2\n',
  },
]

describe('plugin-palette > node > preparePaletteFile', () => {
  describe('should generate palette temp files correctly', () => {
    // oxlint-disable-next-line vitest/require-hook
    presets.forEach(({ content, ext, name }) => {
      it(name, async () => {
        const userPaletteFile = `.vuepress/styles/palette.${ext}`
        const app = await createTestApp({
          files: { [userPaletteFile]: content },
        })

        try {
          const { tempPaletteFile, importCode } = presetOptions[name]
          const tempFile = await preparePaletteFile(app, {
            userPaletteFile,
            tempPaletteFile,
            importCode,
          })

          await expect(fs.readFile(tempFile, 'utf-8')).resolves.toBe(
            importCode(app.dir.source(userPaletteFile)),
          )
        } finally {
          app.cleanup()
        }
      })
    })
  })

  it('should generate empty palette temp file', async () => {
    const app = await createTestApp()

    try {
      const tempFile = await preparePaletteFile(app, {
        userPaletteFile: '.vuepress/styles/palette.css',
        tempPaletteFile: 'styles/non-existent-palette.css',
        importCode: presetOptions.css.importCode,
      })

      await expect(fs.readFile(tempFile, 'utf-8')).resolves.toBe('')
    } finally {
      app.cleanup()
    }
  })
})
