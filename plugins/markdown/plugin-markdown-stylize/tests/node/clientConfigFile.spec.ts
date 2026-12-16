import { describe, expect, it } from 'vitest'
import type { App, PluginFunction, PluginObject } from 'vuepress/core'

import { markdownStylizePlugin } from '../../src/node/index.js'
import { prepareClientConfigFile } from '../../src/node/prepareClientConfigFile.js'

const createApp = (): App =>
  ({
    options: { markdown: {} },
    writeTemp: (_name: string, content: string) => Promise.resolve(content),
  }) as unknown as App

const createPlugin = (
  options: Parameters<typeof markdownStylizePlugin>[0],
): PluginObject =>
  (markdownStylizePlugin(options) as PluginFunction)(createApp())

describe(markdownStylizePlugin, () => {
  it('should not register a client config when no style feature is enabled', () => {
    expect(
      createPlugin({ attrs: true, mark: true, sub: true, sup: true })
        .clientConfigFile,
    ).toBeUndefined()
  })

  it.each([
    ['spoiler', { spoiler: true }],
    ['steps', { steps: true }],
    ['window', { window: true }],
  ] as const)(
    'should register a client config when %s is enabled',
    (_, options) => {
      expect(createPlugin(options).clientConfigFile).toBeTypeOf('function')
    },
  )
})

describe(prepareClientConfigFile, () => {
  it('should only import the spoiler style', async () => {
    const content = await prepareClientConfigFile(createApp(), {
      spoiler: true,
    })

    expect(content).toContain('spoiler.css')
    expect(content).not.toContain('steps.css')
    expect(content).not.toContain('window.css')
  })

  it('should only import the steps style', async () => {
    const content = await prepareClientConfigFile(createApp(), {
      steps: true,
    })

    expect(content).toContain('steps.css')
    expect(content).not.toContain('spoiler.css')
    expect(content).not.toContain('window.css')
  })

  it('should only import the window style', async () => {
    const content = await prepareClientConfigFile(createApp(), {
      window: true,
    })

    expect(content).toContain('window.css')
    expect(content).not.toContain('spoiler.css')
    expect(content).not.toContain('steps.css')
  })
})
