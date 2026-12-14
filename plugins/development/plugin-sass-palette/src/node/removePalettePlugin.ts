import type { App, PluginObject } from 'vuepress/core'

import { PLUGIN_NAME } from './utils.js'

const isPalettePlugin = (plugin: PluginObject, id: string): boolean =>
  plugin.name === PLUGIN_NAME && 'id' in plugin && plugin.id === id

/**
 * Remove sass palette plugin with specific id
 *
 * 移除指定 ID 的 Sass 调色板插件
 *
 * Remove a sass palette plugin instance from app by id to avoid conflicts.
 *
 * 通过 ID 从应用中移除一个 Sass 调色板插件实例以避免冲突。
 *
 * @example
 *   // Remove palette plugin with id "hope"
 *   removePalettePlugin(app, 'hope')
 *
 * @param app - VuePress app instance / VuePress 应用实例
 * @param id - Identifier of the palette plugin / 调色板插件的 ID
 */
export const removePalettePlugin = (app: App, id: string): void => {
  const { plugins } = app.pluginApi

  const index = plugins.findIndex((plugin) => isPalettePlugin(plugin, id))

  if (index !== -1) plugins.splice(index, 1)
}
