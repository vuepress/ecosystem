import { Logger } from '@vuepress/helper'
import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { sharePlugin } from '../../src/node/index.js'
import {
  AVAILABLE_SERVICES,
  DEFAULT_SHARE_SERVICES,
  getShareServices,
} from '../../src/node/services/index.js'
import type {
  SharePluginOptions,
  ShareServiceOptions,
} from '../../src/shared/index.js'

/**
 * Silence the warnings of the plugin
 *
 * Restricting `services` filters the default services, which warns about every
 * name that is no longer available. The tests that only check the result
 * silence these warnings, while the validation tests assert them.
 *
 * 静默插件的警告
 *
 * 限制 `services` 会过滤默认服务，并对每个不再可用的名称发出警告。只检查结果的测试会静默这些警告，校验测试则会对它们进行断言。
 *
 * @returns A function to restore the logger / 用于还原 logger 的函数
 */
const silenceWarnings = (): (() => void) => {
  const warnSpy = vi
    .spyOn(Logger.prototype, 'warn')
    .mockImplementation(() => {})

  return () => {
    warnSpy.mockRestore()
  }
}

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
  it('should resolve every built-in service by default', () => {
    expect(getShareServices().map(({ name }) => name)).toStrictEqual(
      AVAILABLE_SERVICES,
    )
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

  it('should let a later service override an earlier one with the same name', () => {
    const custom: ShareServiceOptions = {
      name: 'qq',
      link: 'https://example.com/share?url=[url]',
      shape: '<svg></svg>',
    }

    expect(getShareServices({ services: ['qq', custom] })).toStrictEqual([
      custom,
    ])
  })
})

describe('share plugin', () => {
  it('should provide every built-in service and the default buttons by default', async () => {
    const app = await createTestApp({ plugins: [sharePlugin()] })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(
        DEFAULT_SHARE_SERVICES,
      )
      expect(DEFAULT_SHARE_SERVICES).toStrictEqual([
        'x',
        'facebook',
        'reddit',
        'telegram',
        'whatsapp',
        'email',
      ])
      expect(services.map(({ name }) => name)).toStrictEqual(AVAILABLE_SERVICES)
      expect(services).toHaveLength(24)

      for (const { link, shape } of services) {
        expect(link).toMatch(/\S/u)
        expect(shape).toContain('<svg')
      }
    } finally {
      app.cleanup()
    }
  })

  it('should only provide the configured services and filter the defaults', async () => {
    const restore = silenceWarnings()
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['x', 'qq'] })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]

      expect(services.map(({ name }) => name)).toStrictEqual(['x', 'qq'])
      expect(services.every(({ shape }) => shape.includes('<svg'))).toBe(true)
      // The other default buttons are no longer available
      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['x'])
    } finally {
      app.cleanup()
      restore()
    }
  })

  it('should drop unavailable default services with a warning', async () => {
    const warnSpy = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => {})
    const app = await createTestApp({
      plugins: [
        sharePlugin({
          services: ['x', 'qq'],
          defaultServices: ['x', 'qq', 'weibo'],
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['x', 'qq'])
      expect(warnSpy).toHaveBeenCalledTimes(1)
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('weibo'))
    } finally {
      app.cleanup()
      warnSpy.mockRestore()
    }
  })

  it('should deduplicate default services', async () => {
    const warnSpy = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => {})
    const app = await createTestApp({
      plugins: [
        sharePlugin({
          services: ['x', 'qq'],
          defaultServices: ['x', 'qq', 'x', 'qq'],
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['x', 'qq'])
      expect(warnSpy).not.toHaveBeenCalled()
    } finally {
      app.cleanup()
      warnSpy.mockRestore()
    }
  })

  it('should include a custom service that can be a default', async () => {
    const custom: ShareServiceOptions = {
      name: 'custom',
      link: 'https://example.com/share?url=[url]',
      shape: '<svg></svg>',
    }
    const app = await createTestApp({
      plugins: [
        sharePlugin({ services: [custom], defaultServices: ['custom'] }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__SHARE_DEFAULT_SERVICES__).toStrictEqual(['custom'])
      expect(defines.__SHARE_SERVICES__).toStrictEqual([custom])
    } finally {
      app.cleanup()
    }
  })

  it('should apply the X user name to the built-in X service', async () => {
    const restore = silenceWarnings()
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['x'], xUserName: 'vuepress' })],
    })

    try {
      const defines = await collectClientDefines(app)
      const services = defines.__SHARE_SERVICES__ as ShareServiceOptions[]
      const [xService] = services

      expect(services).toHaveLength(1)
      expect(xService.link).toContain('via=vuepress')
      expect(xService.link).not.toContain('[x-user]')
    } finally {
      app.cleanup()
      restore()
    }
  })

  it('should let a custom service override the built-in one with the same name', async () => {
    const restore = silenceWarnings()
    const custom: ShareServiceOptions = {
      name: 'qq',
      link: 'https://example.com/share?url=[url]',
      shape: '<svg></svg>',
    }
    const app = await createTestApp({
      plugins: [sharePlugin({ services: ['qq', custom] })],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__SHARE_SERVICES__).toStrictEqual([custom])
    } finally {
      app.cleanup()
      restore()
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
    const restore = silenceWarnings()

    try {
      const options: SharePluginOptions = { services: ['qq'] }

      resolvePlugin(options, true)

      expect(infoSpy).toHaveBeenCalledWith('Options:', options)
    } finally {
      infoSpy.mockRestore()
      restore()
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
