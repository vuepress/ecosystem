import type { IncomingMessage, ServerResponse } from 'node:http'

import type {
  RspackBundlerOptions,
  RspackDevServer,
} from '@vuepress/bundler-rspack'
import type { ViteBundlerOptions } from '@vuepress/bundler-vite'
import type {
  WebpackBundlerOptions,
  WebpackDevServerConfiguration,
} from '@vuepress/bundler-webpack'
import type { NextFunction } from 'connect'
import type { Plugin } from 'vite'
import type { App } from 'vuepress/core'
import { removeLeadingSlash } from 'vuepress/shared'

import { getBundlerName } from './getBundlerName.js'
import { mergeViteConfig } from './vite/index.js'

type WebpackSetupMiddlewares = NonNullable<
  WebpackDevServerConfiguration['setupMiddlewares']
>

type RspackSetupMiddlewares = NonNullable<
  RspackBundlerOptions['devServerSetupMiddlewares']
>

type RequestHandler = (
  request: IncomingMessage,
  response: ServerResponse,
  next: NextFunction,
) => void

const normalizeRoute = (route: string): string =>
  route.length > 1 && route.endsWith('/') ? route.slice(0, -1) : route

const isRouteMatch = (request: IncomingMessage, route: string): boolean => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false

  const url =
    (request as IncomingMessage & { originalUrl?: string }).originalUrl ??
    request.url

  if (!url) return false

  const [pathname] = url.split('?', 1)

  return (
    normalizeRoute(pathname).toLowerCase() ===
    normalizeRoute(route).toLowerCase()
  )
}

/**
 * Options for customizing VuePress Dev Server
 *
 * 自定义 VuePress 开发服务器的选项
 */
export interface DevServerOptions {
  /**
   * Path to be responded
   *
   * 需要响应的路径
   */
  path: string
  /**
   * Respond handler
   *
   * 响应处理函数
   *
   * @param request - Incoming request / 传入的请求
   * @param response - Server response / 服务器响应
   * @returns The response body / 响应内容
   */
  response: (
    request: IncomingMessage,
    response: ServerResponse,
  ) => Promise<Buffer | string>

  /**
   * Error message sent when the handler rejects
   *
   * 处理函数失败时发送的错误信息
   *
   * @default 'The server encountered an error'
   */
  errMsg?: string
}

/**
 * Handle specific path when running VuePress Dev Server
 *
 * 在运行 VuePress 开发服务器时处理特定路径
 *
 * @example
 *   customizeDevServer(bundlerOptions, app, {
 *     path: '/api/hello',
 *     response: async () => 'Hello VuePress',
 *   })
 *
 * @param bundlerOptions - VuePress Bundler config / VuePress 打包器配置
 * @param app - VuePress Node App / VuePress Node 应用
 * @param options - Dev server options / 开发服务器选项
 */
export const customizeDevServer = (
  bundlerOptions: unknown,
  app: App,
  {
    errMsg = 'The server encountered an error',
    response: responseHandler,
    path,
  }: DevServerOptions,
): void => {
  const { base } = app.siteData
  const bundlerName = getBundlerName(app)

  // in dev
  if (app.env.isDev) {
    const route = `${base}${removeLeadingSlash(path)}`

    const requestHandler: RequestHandler = (request, response, next) => {
      if (!isRouteMatch(request, route)) {
        next()
        return
      }

      const initialStatusCode = response.statusCode

      responseHandler(request, response)
        .then((data) => {
          if (response.writableEnded || response.destroyed) return

          if (
            !response.headersSent &&
            response.statusCode === initialStatusCode
          )
            response.statusCode = 200

          response.end(data)
        })
        .catch(() => {
          if (response.writableEnded || response.destroyed) return

          if (
            !response.headersSent &&
            response.statusCode === initialStatusCode
          )
            response.statusCode = 500

          response.end(errMsg)
        })
    }

    // for vite
    if (bundlerName === 'vite') {
      const viteBundlerOptions = bundlerOptions as ViteBundlerOptions
      const viteMockRequestPlugin: Plugin = {
        name: `virtual:dev-server-mock/${path}`,
        configureServer: ({ middlewares }) => {
          middlewares.use(route, requestHandler)
        },
      }

      viteBundlerOptions.viteOptions = mergeViteConfig(
        viteBundlerOptions.viteOptions ?? {},
        { plugins: [viteMockRequestPlugin] },
      )
    }

    // for webpack and rspack
    else if (bundlerName === 'webpack' || bundlerName === 'rspack') {
      if (bundlerName === 'webpack') {
        const webpackBundlerOptions = bundlerOptions as WebpackBundlerOptions
        const { devServerSetupMiddlewares } = webpackBundlerOptions
        const setupMiddlewares: WebpackSetupMiddlewares = (
          middlewares,
          server,
        ) => {
          server.app?.get(route, requestHandler)

          return devServerSetupMiddlewares?.(middlewares, server) ?? middlewares
        }

        webpackBundlerOptions.devServerSetupMiddlewares = setupMiddlewares
      } else {
        const rspackBundlerOptions = bundlerOptions as RspackBundlerOptions
        const { devServerSetupMiddlewares } = rspackBundlerOptions
        const setupMiddlewares: RspackSetupMiddlewares = (
          middlewares,
          server: RspackDevServer,
        ) => {
          server.app?.use(route, requestHandler)

          return devServerSetupMiddlewares?.(middlewares, server) ?? middlewares
        }

        rspackBundlerOptions.devServerSetupMiddlewares = setupMiddlewares
      }
    }
  }
}
