import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { iconPlugin } from '../src/node/index.js'
import type { IconPluginOptions } from '../src/node/index.js'
import { logger } from '../src/node/utils.js'

/**
 * Resolve the plugin object for a given environment
 *
 * The plugin only logs its options in debug mode, so the environment flags are
 * stubbed instead of building a whole test app.
 *
 * 按给定环境解析插件对象
 *
 * 插件只在调试模式下输出配置，因此这里用桩环境代替完整的测试应用。
 *
 * @param options - The plugin options to resolve / 待解析的插件配置
 * @param isDebug - Whether the environment is in debug mode / 环境是否处于调试模式
 * @returns The resolved plugin object / 解析得到的插件对象
 */
const resolvePlugin = (
  options: IconPluginOptions = {},
  isDebug = false,
): PluginObject =>
  iconPlugin(options)({
    env: { isDebug },
  } as App)

describe('icon plugin', () => {
  it('should log the options in debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      const options: IconPluginOptions = { type: 'iconify' }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should not log the options outside debug mode', () => {
    const infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {})

    try {
      resolvePlugin({ type: 'iconify' })

      expect(infoSpy).not.toHaveBeenCalled()
    } finally {
      infoSpy.mockRestore()
    }
  })
})
