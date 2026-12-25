import path from 'node:path'

import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App, PluginObject } from 'vuepress/core'

import { feedPlugin } from '../../src/node/feedPlugin.js'
import type { FeedPluginOptions } from '../../src/node/index.js'

type RequestHandler = (request: unknown, response: unknown) => void

const DEFAULT_OPTIONS: FeedPluginOptions = {
  hostname: 'https://example.com',
  devServer: true,
  atom: true,
  json: true,
  rss: true,
}

interface ViteMiddlewareServer {
  middlewares: {
    use: (path: string, handler: RequestHandler) => void
  }
}

interface ViteMockPlugin {
  name?: string
  configureServer?: (server: ViteMiddlewareServer) => void
}

interface CapturedResponse {
  body: string
  headers: Record<string, string>
  statusCode: number
}

/**
 * Register the plugin middleware on a fake Vite dev server
 *
 * 在模拟的 Vite 开发服务器上注册插件中间件
 *
 * @param app - Test app / 测试 app
 * @param options - Feed plugin options / Feed 插件选项
 * @returns Middleware handlers keyed by route / 以路由为键的中间件处理器
 */
const registerMiddleware = async (
  app: App,
  options: FeedPluginOptions = DEFAULT_OPTIONS,
): Promise<Record<string, RequestHandler>> => {
  // the dev server middleware is only registered in dev
  app.env.isDev = true
  app.options.bundler.name = '@vuepress/bundler-vite'

  const plugin: PluginObject = feedPlugin(options)(app)
  const extendsBundlerOptions = plugin.extendsBundlerOptions as unknown as (
    config: Record<string, unknown>,
    app: App,
  ) => Promise<void>
  const bundlerOptions: Record<string, unknown> = { viteOptions: {} }

  await extendsBundlerOptions(bundlerOptions, app)

  const handlers: Record<string, RequestHandler> = {}
  const { plugins } = bundlerOptions.viteOptions as {
    plugins: ViteMockPlugin[]
  }

  for (const vitePlugin of plugins) {
    const prefix = 'virtual:dev-server-mock/'

    if (vitePlugin.name?.startsWith(prefix)) {
      vitePlugin.configureServer?.({
        middlewares: {
          use: (route, handler) => {
            handlers[route] = (request, response): void => {
              handler(
                {
                  method: 'GET',
                  url: route,
                  ...(request as Record<string, unknown>),
                },
                response,
              )
            }
          },
        },
      })
    }
  }

  return handlers
}

/**
 * Send a request to a middleware handler
 *
 * 向中间件处理器发送请求
 *
 * @param handler - Middleware handler / 中间件处理器
 * @returns Captured response / 捕获的响应
 */
const request = (handler: RequestHandler): Promise<CapturedResponse> =>
  new Promise((resolve) => {
    const captured: CapturedResponse = {
      body: '',
      headers: {},
      statusCode: 0,
    }
    const response = {
      statusCode: 0,
      setHeader: (name: string, value: string): void => {
        captured.headers[name.toLowerCase()] = value
      },
      end: (data?: string | Buffer): void => {
        captured.body = data?.toString() ?? ''
        captured.statusCode = response.statusCode
        resolve(captured)
      },
    }

    handler({}, response)
  })

describe('feed dev server middleware', () => {
  it('should serve a feed containing pages added after registration', async () => {
    const app = await createTestApp()

    try {
      const handlers = await registerMiddleware(app)
      const page = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'posts/one.md'),
        content: '# Added after registration',
      })

      // simulate a plugin (e.g. the blog plugin) creating pages on initialized
      app.pages.push(page)

      const handler = handlers['/rss.xml']

      expect(handler).toBeTypeOf('function')

      const { body, statusCode } = await request(handler)

      expect(statusCode).toBe(200)
      expect(body).toContain('Added after registration')
    } finally {
      app.cleanup()
    }
  })

  it('should regenerate the feed on every request', async () => {
    const app = await createTestApp()

    try {
      const handlers = await registerMiddleware(app)
      const firstPage = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'posts/first.md'),
        content: '# First post',
      })

      app.pages.push(firstPage)

      const first = await request(handlers['/rss.xml'])

      expect(first.body).toContain('First post')

      const secondPage = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'posts/second.md'),
        content: '# Second post',
      })

      app.pages.push(secondPage)

      const second = await request(handlers['/rss.xml'])

      expect(second.body).toContain('Second post')
    } finally {
      app.cleanup()
    }
  })

  it('should generate each locale feed from its own pages', async () => {
    const app = await createTestApp({
      locales: { '/zh/': { lang: 'zh-CN', title: '中文站点' } },
    })

    try {
      const handlers = await registerMiddleware(app, {
        hostname: 'https://example.com',
        devServer: true,
        rss: true,
        locales: { '/zh/': { rss: true } },
      })
      const rootPage = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'root.md'),
        content: '# Root post',
      })
      const zhPage = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'zh/post.md'),
        content: '# Chinese post',
      })

      app.pages.push(rootPage, zhPage)

      const rootFeed = await request(handlers['/rss.xml'])
      const zhFeed = await request(handlers['/zh/rss.xml'])

      expect(rootFeed.body).toContain('Root post')
      expect(rootFeed.body).not.toContain('Chinese post')
      expect(zhFeed.body).toContain('Chinese post')
      expect(zhFeed.body).not.toContain('Root post')
    } finally {
      app.cleanup()
    }
  })

  it('should only register routes for enabled formats', async () => {
    const app = await createTestApp()

    try {
      const handlers = await registerMiddleware(app, {
        hostname: 'https://example.com',
        devServer: true,
        rss: true,
      })

      expect(Object.keys(handlers).sort()).toStrictEqual([
        '/rss.xml',
        '/rss.xsl',
      ])
    } finally {
      app.cleanup()
    }
  })

  it('should respond with an error when feed generation fails', async () => {
    const app = await createTestApp()

    try {
      const handlers = await registerMiddleware(app, {
        ...DEFAULT_OPTIONS,
        filter: () => {
          throw new Error('Generation failed')
        },
      })
      const page = await createTestPage(app, {
        filePath: path.join(app.dir.source(), 'posts/broken.md'),
        content: '# Broken post',
      })

      app.pages.push(page)

      const { body, statusCode } = await request(handlers['/rss.xml'])

      expect(statusCode).toBe(500)
      expect(body).toBe('Unexpected feed generation error')
    } finally {
      app.cleanup()
    }
  })

  it('should serve every output with the matching content type', async () => {
    const app = await createTestApp()

    try {
      const handlers = await registerMiddleware(app)
      const expectedContentTypes: [string, string][] = [
        ['/atom.xml', 'application/atom+xml'],
        ['/feed.json', 'application/json'],
        ['/rss.xml', 'application/xml'],
        ['/atom.xsl', 'application/xml'],
        ['/rss.xsl', 'application/xml'],
      ]
      const responses = await Promise.all(
        expectedContentTypes.map(
          async ([route, contentType]) =>
            [contentType, await request(handlers[route])] as const,
        ),
      )

      for (const [contentType, { headers, statusCode }] of responses) {
        expect(statusCode).toBe(200)
        expect(headers['content-type']).toBe(contentType)
      }
    } finally {
      app.cleanup()
    }
  })
})
