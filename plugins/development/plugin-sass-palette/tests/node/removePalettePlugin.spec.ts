import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { PluginObject } from 'vuepress/core'

import { removePalettePlugin } from '../../src/node/removePalettePlugin.js'
import { PLUGIN_NAME } from '../../src/node/utils.js'

type TestPlugin = PluginObject & { id?: string }

const plugin = (name: string, id?: string): TestPlugin => ({
  name,
  ...(id === undefined ? {} : { id }),
})

describe(removePalettePlugin, () => {
  it('should remove the palette plugin when it is not the first plugin', async () => {
    const app = await createTestApp()

    try {
      const initial = [...app.pluginApi.plugins]
      const unrelated: TestPlugin = plugin('unrelated-plugin')
      const target: TestPlugin = plugin(PLUGIN_NAME, 'hope')

      app.pluginApi.plugins.push(unrelated, target)

      removePalettePlugin(app, 'hope')

      expect(app.pluginApi.plugins).toStrictEqual([...initial, unrelated])
    } finally {
      app.cleanup()
    }
  })

  it('should remove only the palette plugin with the given id', async () => {
    const app = await createTestApp()

    try {
      const initial = [...app.pluginApi.plugins]
      const first: TestPlugin = plugin(PLUGIN_NAME, 'first')
      const unrelated: TestPlugin = plugin('unrelated-plugin')
      const target: TestPlugin = plugin(PLUGIN_NAME, 'target')
      const last: TestPlugin = plugin(PLUGIN_NAME, 'last')

      app.pluginApi.plugins.push(first, unrelated, target, last)

      removePalettePlugin(app, 'target')

      expect(app.pluginApi.plugins).toStrictEqual([
        ...initial,
        first,
        unrelated,
        last,
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should leave all plugins untouched when the id is not registered', async () => {
    const app = await createTestApp()

    try {
      const initial = [...app.pluginApi.plugins]
      const unrelated: TestPlugin = plugin('unrelated-plugin')

      app.pluginApi.plugins.push(unrelated)

      removePalettePlugin(app, 'missing')

      expect(app.pluginApi.plugins).toStrictEqual([...initial, unrelated])
    } finally {
      app.cleanup()
    }
  })
})
