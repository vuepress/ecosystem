import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'

import { createTestApp } from '@vuepress/test-utils'
import type { TestAppOptions } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { customizeDevServer } from '../../src/node/bundler/customizeDevServer.js'
import type { DevServerOptions } from '../../src/node/bundler/customizeDevServer.js'

type BundlerName = 'vite' | 'webpack' | 'rspack'

type Next = (error?: unknown) => void

type Middleware = (
  request: IncomingMessage,
  response: ServerResponse,
  next: Next,
) => void

interface RegisteredRoute {
  method: 'GET' | 'USE'
  path: string
  handler: Middleware
}

interface DispatchResult {
  statusCode: number
  body: string
  fallthrough: boolean
}

const bundlerNames: BundlerName[] = ['vite', 'webpack', 'rspack']

const frameworkOf = (bundlerName: BundlerName): 'connect' | 'express' =>
  bundlerName === 'vite' ? 'connect' : 'express'

const stripTrailingSlash = (path: string): string =>
  path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path

const withApp = async (
  bundlerName: BundlerName,
  options: Pick<TestAppOptions, 'base'>,
  run: (app: App) => Promise<void>,
): Promise<void> => {
  const app = await createTestApp(options)

  app.env.isDev = true
  app.options.bundler.name = `@vuepress/bundler-${bundlerName}`

  try {
    await run(app)
  } finally {
    app.cleanup()
  }
}

const registerRoutes = (
  bundlerName: BundlerName,
  app: App,
  options: DevServerOptions,
): RegisteredRoute[] => {
  const routes: RegisteredRoute[] = []
  const recordUse = (
    routeOrHandler: string | Middleware,
    handler?: Middleware,
  ): void => {
    if (typeof routeOrHandler === 'string')
      routes.push({ method: 'USE', path: routeOrHandler, handler: handler! })
    else routes.push({ method: 'USE', path: '/', handler: routeOrHandler })
  }

  if (bundlerName === 'vite') {
    const bundlerOptions: {
      viteOptions?: {
        plugins?: {
          name?: string
          configureServer?: (server: {
            middlewares: {
              use: (
                routeOrHandler: string | Middleware,
                handler?: Middleware,
              ) => void
            }
          }) => void
        }[]
      }
    } = { viteOptions: {} }

    customizeDevServer(bundlerOptions, app, options)

    for (const plugin of bundlerOptions.viteOptions?.plugins ?? []) {
      if (plugin.name?.startsWith('virtual:dev-server-mock/')) {
        plugin.configureServer?.({
          middlewares: { use: recordUse },
        })
      }
    }
  } else {
    const bundlerOptions: {
      devServerSetupMiddlewares?: (
        middlewares: unknown[],
        server: {
          app?: {
            get?: (route: string, handler: Middleware) => void
            use?: (
              routeOrHandler: string | Middleware,
              handler?: Middleware,
            ) => void
          }
        },
      ) => unknown[]
    } = {}

    customizeDevServer(bundlerOptions, app, options)

    bundlerOptions.devServerSetupMiddlewares?.([], {
      app: {
        get: (route, handler) => {
          routes.push({ method: 'GET', path: route, handler })
        },
        use: recordUse,
      },
    })
  }

  return routes
}

const dispatch = async (
  routes: RegisteredRoute[],
  framework: 'connect' | 'express',
  { method = 'GET', url }: { method?: string; url: string },
): Promise<DispatchResult> => {
  let fallthrough = false

  const server = createServer((request, response) => {
    const requestUrl = request.url ?? '/'
    const [pathname, search = ''] = requestUrl.split('?')
    const requestMethod = request.method ?? 'GET'
    let index = 0

    const next = (): void => {
      const route = routes[index]

      index += 1

      if (!route) {
        fallthrough = true
        response.statusCode = 404
        response.end('Not Found')
        return
      }

      const target = stripTrailingSlash(route.path.toLowerCase())
      const path = pathname.toLowerCase()

      if (framework === 'connect') {
        const matches =
          target === '/' ||
          (path.startsWith(target) &&
            [undefined, '/', '.'].includes(path[target.length]))

        if (!matches) {
          next()
          return
        }

        ;(request as IncomingMessage & { originalUrl?: string }).originalUrl =
          requestUrl

        if (target !== '/') {
          request.url = `${pathname.slice(target.length) || '/'}${
            search ? `?${search}` : ''
          }`
        }
      } else {
        const matches =
          route.method === 'GET'
            ? (requestMethod === 'GET' || requestMethod === 'HEAD') &&
              stripTrailingSlash(path) === target
            : target === '/' || path === target || path.startsWith(`${target}/`)

        if (!matches) {
          next()
          return
        }

        ;(request as IncomingMessage & { originalUrl?: string }).originalUrl =
          requestUrl

        if (route.method === 'USE' && target !== '/') {
          request.url = `${pathname.slice(target.length) || '/'}${
            search ? `?${search}` : ''
          }`
        }
      }

      route.handler(request, response, next)
    }

    next()
  })

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve)
  })

  try {
    const { port } = server.address() as AddressInfo
    const response = await fetch(`http://127.0.0.1:${port}${url}`, {
      method,
    })

    return {
      statusCode: response.status,
      body: await response.text(),
      fallthrough,
    }
  } finally {
    server.closeAllConnections()
    await new Promise<void>((resolve) => {
      server.close(() => resolve())
    })
  }
}

describe.each(bundlerNames)(customizeDevServer, (bundlerName) => {
  const framework = frameworkOf(bundlerName)

  it('should respond with the returned body and default status code', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: () => Promise.resolve('Hello VuePress'),
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'Hello VuePress',
        fallthrough: false,
      })
    })
  })

  it('should preserve the status code set by the response handler', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.statusCode = 201
          return Promise.resolve('Created')
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 201,
        body: 'Created',
        fallthrough: false,
      })
    })
  })

  it('should preserve headers sent by the response handler', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.writeHead(202)
          return Promise.resolve('Accepted')
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 202,
        body: 'Accepted',
        fallthrough: false,
      })
    })
  })

  it('should append the returned body when the response handler already sent headers', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.writeHead(201)
          response.write('Hello ')
          return Promise.resolve('VuePress')
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 201,
        body: 'Hello VuePress',
        fallthrough: false,
      })
    })
  })

  it('should not write again when the response handler already ended the response', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.statusCode = 201
          response.end('Custom response')
          return Promise.resolve('Ignored response')
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 201,
        body: 'Custom response',
        fallthrough: false,
      })
    })
  })

  it('should respond with an error when the response handler rejects', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: () => Promise.reject(new Error('boom')),
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 500,
        body: 'The server encountered an error',
        fallthrough: false,
      })
    })
  })

  it('should use the custom error message when the response handler rejects', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        errMsg: 'Unexpected api error',
        response: () => Promise.reject(new Error('boom')),
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 500,
        body: 'Unexpected api error',
        fallthrough: false,
      })
    })
  })

  it('should preserve an explicit error status code set by the response handler', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.statusCode = 404
          return Promise.reject(new Error('Not found'))
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'The server encountered an error',
        fallthrough: false,
      })
    })
  })

  it('should not overwrite a response ended before the handler rejected', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: (_request, response) => {
          response.statusCode = 418
          response.end('Teapot')
          return Promise.reject(new Error('boom'))
        },
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 418,
        body: 'Teapot',
        fallthrough: false,
      })
    })
  })

  it('should only handle GET and HEAD requests for the exact path', async () => {
    await withApp(bundlerName, {}, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: () => Promise.resolve('matched'),
      })

      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'matched',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { method: 'HEAD', url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: '',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { url: '/api?foo=bar' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'matched',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { url: '/api/' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'matched',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { method: 'POST', url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'Not Found',
        fallthrough: true,
      })
      await expect(
        dispatch(routes, framework, { url: '/api/other' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'Not Found',
        fallthrough: true,
      })
      await expect(
        dispatch(routes, framework, { url: '/api.json' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'Not Found',
        fallthrough: true,
      })
    })
  })

  it('should include the site base in the matched path', async () => {
    await withApp(bundlerName, { base: '/docs/' }, async (app) => {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: () => Promise.resolve('matched'),
      })

      await expect(
        dispatch(routes, framework, { url: '/docs/api' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'matched',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { url: '/docs/api?foo=bar' }),
      ).resolves.toStrictEqual({
        statusCode: 200,
        body: 'matched',
        fallthrough: false,
      })
      await expect(
        dispatch(routes, framework, { url: '/api' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'Not Found',
        fallthrough: true,
      })
      await expect(
        dispatch(routes, framework, { url: '/docs/api/other' }),
      ).resolves.toStrictEqual({
        statusCode: 404,
        body: 'Not Found',
        fallthrough: true,
      })
    })
  })

  it('should not register middleware outside dev', async () => {
    const app = await createTestApp()

    app.options.bundler.name = `@vuepress/bundler-${bundlerName}`

    try {
      const routes = registerRoutes(bundlerName, app, {
        path: '/api',
        response: () => Promise.resolve('matched'),
      })

      expect(routes).toHaveLength(0)
    } finally {
      app.cleanup()
    }
  })
})
