import { describe, expect, it } from 'vitest'
import type { App, PluginFunction } from 'vuepress/core'

import { linksCheckPlugin } from '../../src/node/linksCheckPlugin.js'

const createApp = (): App =>
  ({
    env: { isBuild: false, isDev: true },
  }) as unknown as App

describe(linksCheckPlugin, () => {
  it('should work without options', () => {
    expect(() => linksCheckPlugin()).not.toThrow()

    const plugin = (linksCheckPlugin() as PluginFunction)(createApp())

    expect(plugin.name).toBe('@vuepress/plugin-links-check')
    expect(plugin.extendsMarkdown).toBeTypeOf('function')
    expect(plugin.extendsPage).toBeTypeOf('function')
    expect(plugin.onInitialized).toBeTypeOf('function')
  })

  it('should work with empty options', () => {
    const plugin = (linksCheckPlugin({}) as PluginFunction)(createApp())

    expect(plugin.name).toBe('@vuepress/plugin-links-check')
    expect(plugin.extendsMarkdown).toBeTypeOf('function')
  })
})
