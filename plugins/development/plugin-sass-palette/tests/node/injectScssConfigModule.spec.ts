import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { injectScssConfigModule } from '../../src/node/injectScssConfigModule.js'

const createApp = (bundlerName: string): App =>
  ({
    options: { bundler: { name: `@vuepress/bundler-${bundlerName}` } },
  }) as unknown as App

type AdditionalData = (
  content: string,
  loaderContext: unknown,
) => string | Promise<string>

interface ViteConfigStub {
  viteOptions: {
    css?: {
      preprocessorOptions?: {
        scss?: { additionalData?: string | AdditionalData }
      }
    }
  }
}

interface SassLoaderConfigStub {
  scss?: { additionalData?: AdditionalData }
}

const getViteAdditionalData = (id: string): AdditionalData => {
  const config: ViteConfigStub = { viteOptions: {} }

  injectScssConfigModule(config, createApp('vite'), id)

  return config.viteOptions.css!.preprocessorOptions!.scss!
    .additionalData as AdditionalData
}

const getWebpackAdditionalData = (id: string): AdditionalData => {
  const config: SassLoaderConfigStub = {}

  injectScssConfigModule(config, createApp('webpack'), id)

  return config.scss!.additionalData!
}

const run = async (
  additionalData: AdditionalData,
  content: string,
): Promise<string> => additionalData(content, {})

describe(injectScssConfigModule, () => {
  describe('vite', () => {
    it('should inject the config module when one of its variables is referenced', async () => {
      const additionalData = getViteAdditionalData('hope')

      await expect(
        run(additionalData, '@debug hope-config.$color;'),
      ).resolves.toBe(
        '@use "@sass-palette/hope-config";\n@debug hope-config.$color;',
      )
    })

    it('should inject the palette module when one of its variables is referenced', async () => {
      const additionalData = getViteAdditionalData('hope')

      await expect(
        run(additionalData, '@debug hope-palette.$color;'),
      ).resolves.toBe(
        '@use "@sass-palette/hope-palette";\n@debug hope-palette.$color;',
      )
    })

    it('should inject both modules in a stable order', async () => {
      const additionalData = getViteAdditionalData('hope')

      await expect(
        run(
          additionalData,
          '@debug hope-config.$color;\n@debug hope-palette.$color;',
        ),
      ).resolves.toBe(
        [
          '@use "@sass-palette/hope-palette";',
          '@use "@sass-palette/hope-config";',
          '@debug hope-config.$color;',
          '@debug hope-palette.$color;',
        ].join('\n'),
      )
    })

    it('should not inject the module when it is imported with a namespace alias', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content =
        '@use "@sass-palette/hope-config";\n@debug hope-config.$color;'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should not inject the module when it is imported with a single quote', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content =
        "@use '@sass-palette/hope-config';\n@debug hope-config.$color;"

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should not inject the module when it is imported as `*`', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content =
        '@use "@sass-palette/hope-config" as *;\n@debug hope-config.$color;'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should not inject the module when it is imported with a configuration', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content =
        '@use "@sass-palette/hope-config" with ($color: red);\n@debug hope-config.$color;'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should not inject the module when it is imported with a multi-line configuration', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content = [
        '@use "@sass-palette/hope-config" with (',
        '  $color: red,',
        ');',
        '@debug hope-config.$color;',
      ].join('\n')

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should ignore a plain mention of the module name', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content =
        '// hope-config is provided by the plugin\n.a { color: red; }'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should not inject either module for unrelated content', async () => {
      const additionalData = getViteAdditionalData('hope')
      const content = '.a { color: red; }'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should keep the original additionalData string', async () => {
      const config: ViteConfigStub = {
        viteOptions: {
          css: {
            preprocessorOptions: {
              scss: { additionalData: '$injected: true;' },
            },
          },
        },
      }

      injectScssConfigModule(config, createApp('vite'), 'hope')

      const { additionalData } =
        config.viteOptions.css!.preprocessorOptions!.scss!

      await expect(
        run(additionalData as AdditionalData, '@debug hope-config.$color;'),
      ).resolves.toBe(
        '@use "@sass-palette/hope-config";\n$injected: true;@debug hope-config.$color;',
      )
    })

    it('should support an empty id', async () => {
      const additionalData = getViteAdditionalData('')

      await expect(run(additionalData, '@debug config.$color;')).resolves.toBe(
        '@use "@sass-palette/config";\n@debug config.$color;',
      )
    })

    it('should not inject the module of an empty id for a plain `config` mention', async () => {
      const additionalData = getViteAdditionalData('')
      const content = '$config: red;\n.a { color: $config; }'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })

    it('should escape a regular expression metacharacter in the id', async () => {
      const additionalData = getViteAdditionalData('a.b')

      await expect(
        run(additionalData, '@debug a.b-config.$color;'),
      ).resolves.toBe(
        '@use "@sass-palette/a.b-config";\n@debug a.b-config.$color;',
      )
    })

    it('should not treat a module of another id as imported', async () => {
      const additionalData = getViteAdditionalData('a.b')
      const content =
        '@use "@sass-palette/axb-config";\n@debug a.b-config.$color;'

      await expect(run(additionalData, content)).resolves.toBe(
        `@use "@sass-palette/a.b-config";\n${content}`,
      )
    })

    it('should not treat a reference to another id as a reference', async () => {
      const additionalData = getViteAdditionalData('a.b')
      const content = '@debug axb-config.$color;'

      await expect(run(additionalData, content)).resolves.toBe(content)
    })
  })

  describe('webpack', () => {
    it('should inject the config module when one of its variables is referenced', () => {
      const additionalData = getWebpackAdditionalData('hope')

      expect(additionalData('@debug hope-config.$color;', {})).toBe(
        '@use "@sass-palette/hope-config";\n@debug hope-config.$color;',
      )
    })

    it('should not duplicate an import with an `as` clause', () => {
      const additionalData = getWebpackAdditionalData('hope')
      const content =
        '@use "@sass-palette/hope-config" as *;\n@debug hope-config.$color;'

      expect(additionalData(content, {})).toBe(content)
    })

    it('should ignore a plain mention of the module name', () => {
      const additionalData = getWebpackAdditionalData('hope')
      const content = '// hope-config is provided by the plugin'

      expect(additionalData(content, {})).toBe(content)
    })
  })

  describe('rspack', () => {
    it('should inject the palette module when one of its variables is referenced', () => {
      const config: SassLoaderConfigStub = {}

      injectScssConfigModule(config, createApp('rspack'), 'hope')

      expect(
        config.scss!.additionalData!('@debug hope-palette.$color;', {}),
      ).toBe('@use "@sass-palette/hope-palette";\n@debug hope-palette.$color;')
    })
  })
})
