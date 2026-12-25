import { describe, expect, it } from 'vitest'
import type { App, PluginFunction, PluginObject } from 'vuepress/core'

import { markdownExtPlugin } from '../../src/node/index.js'
import { prepareClientConfigFile } from '../../src/node/prepareClientConfigFile.js'

const createApp = (): App =>
  ({
    options: { lang: 'en-US', locales: {}, markdown: {} },
    writeTemp: (_name: string, content: string) => Promise.resolve(content),
  }) as unknown as App

const createPlugin = (
  options: Parameters<typeof markdownExtPlugin>[0],
): PluginObject => (markdownExtPlugin(options) as PluginFunction)(createApp())

describe(markdownExtPlugin, () => {
  it('should not register a client config when no style feature is enabled', () => {
    expect(
      createPlugin({ component: true, vPre: true }).clientConfigFile,
    ).toBeUndefined()
    expect(
      createPlugin({ gfm: false, footnote: false, tasklist: false })
        .clientConfigFile,
    ).toBeUndefined()
  })

  it('should not register a client config when gfm style features are disabled', () => {
    expect(
      createPlugin({ footnote: false, gfm: true, tasklist: false })
        .clientConfigFile,
    ).toBeUndefined()
  })

  it.each([
    ['footnote', { footnote: true }],
    ['tasklist', { tasklist: true }],
    ['gfm', { gfm: true }],
  ] as const)(
    'should register a client config when %s is enabled',
    (_, options) => {
      expect(createPlugin(options).clientConfigFile).toBeTypeOf('function')
    },
  )
})

describe(prepareClientConfigFile, () => {
  it('should only import the footnote style', async () => {
    const content = await prepareClientConfigFile(createApp(), {
      footnote: true,
    })

    expect(content).toContain('footnote.css')
    expect(content).not.toContain('tasklist.css')
  })

  it('should only import the tasklist style', async () => {
    const content = await prepareClientConfigFile(createApp(), {
      tasklist: true,
    })

    expect(content).toContain('tasklist.css')
    expect(content).not.toContain('footnote.css')
  })

  it('should import both styles when gfm is enabled', async () => {
    const content = await prepareClientConfigFile(createApp(), { gfm: true })

    expect(content).toContain('footnote.css')
    expect(content).toContain('tasklist.css')
  })

  it('should not import any style when no style feature is enabled', async () => {
    const content = await prepareClientConfigFile(createApp(), {})

    expect(content).not.toContain('.css')
  })
})
