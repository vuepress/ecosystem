import { Logger } from '@vuepress/helper'
import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { sharePlugin } from '../../src/node/index.js'
import { getShareServices } from '../../src/node/services/index.js'
import type {
  SharePluginOptions,
  ShareServiceOptions,
} from '../../src/shared/index.js'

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
  options: SharePluginOptions = {},
  isDebug = false,
): PluginObject =>
  (sharePlugin(options) as (app: App) => PluginObject)({
    env: { isDebug },
  } as App)

describe('share services', () => {
  it('should use the default services', () => {
    expect(getShareServices().map(({ name }) => name)).toStrictEqual([
      'x',
      'facebook',
      'reddit',
      'telegram',
      'whatsapp',
      'email',
    ])
  })

  it('should resolve built-in services and ignore unknown names', () => {
    const services = getShareServices({
      services: ['qq', 'unknown' as never, 'weibo'],
    })

    expect(services.map(({ name }) => name)).toStrictEqual(['qq', 'weibo'])
    expect(services[0].shape).toContain('<svg')
  })

  it('should add the X user name as the via parameter', () => {
    const [service] = getShareServices({
      services: ['x'],
      xUserName: 'vuepress',
    })

    expect(service.label).toBe('X')
    expect(service.link).toContain('https://x.com/intent/tweet')
    expect(service.link).toContain('via=vuepress')
    expect(service.link).not.toContain('[x-user]')
  })

  it('should keep a valid custom service and ignore an invalid one', () => {
    const custom: ShareServiceOptions = {
      name: 'custom',
      link: 'https://example.com/share?url=[url]&title=[title]',
      shape: '<svg></svg>',
    }

    expect(
      getShareServices({
        services: [custom, { name: 'invalid' } as never],
      }),
    ).toStrictEqual([custom])
  })
})

describe('share plugin', () => {
  it('should provide the configured defaults and every built-in service', async () => {
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['qq'] })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['qq'])
      expect(services).toHaveLength(24)
      expect(services.map(({ name }) => name)).toContain('x')
      expect(services.every(({ name }) => typeof name === 'string')).toBe(true)
    } finally {
      app.cleanup()
    }
  })

  it('should include a custom service in the client defines', async () => {
    const custom: ShareServiceOptions = {
      name: 'custom',
      link: 'https://example.com/share?url=[url]',
      shape: '<svg></svg>',
    }
    const app = await createTestApp({
      plugins: [sharePlugin({ services: [custom] })],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['custom'])
      expect(defines.__SHARE_SERVICES__).toContainEqual(custom)
    } finally {
      app.cleanup()
    }
  })

  it('should apply the X user name to the built-in X service', async () => {
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['qq'], xUserName: 'vuepress' })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]
      const x = services.find(({ name }) => name === 'x')

      // `x` is not a configured service, but `Share services="x"` still renders it
      expect(x?.link).toContain('via=vuepress')
      expect(x?.link).not.toContain('[x-user]')
    } finally {
      app.cleanup()
    }
  })

  it('should let a custom service override the built-in one with the same name', async () => {
    const custom: ShareServiceOptions = {
      name: 'qq',
      link: 'https://example.com/share?url=[url]',
      shape: '<svg></svg>',
    }
    const app = await createTestApp({
      plugins: [sharePlugin({ services: [custom] })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]

      expect(services).toHaveLength(24)
      expect(services.filter(({ name }) => name === 'qq')).toStrictEqual([
        custom,
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should list every service once', async () => {
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['x', 'qq'] })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]
      const names = services.map(({ name }) => name)

      expect(names).toHaveLength(24)
      expect(new Set(names).size).toBe(names.length)
      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['x', 'qq'])
    } finally {
      app.cleanup()
    }
  })
})

describe('share plugin options log', () => {
  it('should log the options in debug mode', () => {
    // The logger lives inside the plugin module, so the class prototype is spied
    // on instead of the instance
    const infoSpy = vi
      .spyOn(Logger.prototype, 'info')
      .mockImplementation(() => {})

    try {
      const options: SharePluginOptions = { services: ['qq'] }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
    }
  })

  it('should not log the options outside debug mode', () => {
    const infoSpy = vi
      .spyOn(Logger.prototype, 'info')
      .mockImplementation(() => {})

    try {
      resolvePlugin()

      expect(infoSpy).not.toHaveBeenCalled()
    } finally {
      infoSpy.mockRestore()
    }
  })
})
