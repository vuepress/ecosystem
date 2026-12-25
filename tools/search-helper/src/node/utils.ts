import { Logger } from '@vuepress/helper'
import type { App } from 'vuepress/core'

/**
 * Create a logger for a search plugin.
 *
 * 为搜索插件创建日志记录器。
 *
 * @example
 *   import { createSearchLogger } from '@vuepress/search-helper'
 *
 *   const logger = createSearchLogger('@vuepress/plugin-slimsearch')
 *   logger.info('Search index is ready')
 *
 * @param name - Name of the plugin / 插件名称
 * @returns Logger / 日志记录器
 */
export const createSearchLogger = (name: string): Logger => new Logger(name)

/**
 * Get the language of a locale, which is used to tokenize its search index.
 *
 * 获取语言环境的语言，用于分词该语言环境的搜索索引。
 *
 * @example
 *   import { getLocaleLanguage } from '@vuepress/search-helper'
 *
 *   getLocaleLanguage(app, '/zh/') // 'zh-CN'
 *
 * @param app - VuePress app / VuePress 应用实例
 * @param localePath - Path of the locale / 语言环境的路径
 * @returns Language of the locale / 语言环境的语言
 */
export const getLocaleLanguage = (app: App, localePath: string): string =>
  app.options.locales[localePath]?.lang ?? app.options.lang

/**
 * Get the name of the temp file chunk of a locale.
 *
 * 获取语言环境临时文件分块的名称。
 *
 * @example
 *   import { getLocaleChunkName } from '@vuepress/search-helper'
 *
 *   getLocaleChunkName('/') // 'root'
 *   getLocaleChunkName('/zh/') // 'zh'
 *
 * @param locale - Path of the locale / 语言环境的路径
 * @returns Name of the chunk / 分块的名称
 */
export const getLocaleChunkName = (locale: string): string =>
  locale.replaceAll('/', '') || 'root'

/**
 * Resolve the idle timeout of the shared search worker.
 *
 * The value is injected to the client through `define`, which JSON serializes
 * every value, so `Infinity` is encoded as a finite number that the client
 * keeps the worker alive for, and negative or non-finite values are normalized
 * to `0`, which destroys the worker as soon as the search modal is closed.
 *
 * 解析共享搜索工作线程的空闲超时。
 *
 * 该值通过 `define` 注入客户端，而 `define` 会对每个值做 JSON 序列化，因此 `Infinity`
 * 会被编码为客户端用于「永不终止」的有限数字，负数与非有限值则归一化为 `0`，即搜索弹窗关闭后立即销毁工作线程。
 *
 * @example
 *   import { resolveWorkerIdleTimeout } from '@vuepress/search-helper'
 *
 *   resolveWorkerIdleTimeout() // 60000
 *   resolveWorkerIdleTimeout(Infinity) // Number.MAX_SAFE_INTEGER
 *   resolveWorkerIdleTimeout(-1) // 0
 *
 * @param timeout - Idle timeout in milliseconds, `undefined` uses the default /
 *   空闲超时（毫秒），`undefined` 时使用默认值
 * @returns Resolved idle timeout in milliseconds / 解析后的空闲超时（毫秒）
 */
export const resolveWorkerIdleTimeout = (timeout?: number): number => {
  if (timeout === undefined) return 60_000
  // `Infinity` can not survive `JSON.stringify`; the client treats any value
  // above the maximum timer delay as "never terminate"
  if (timeout === Number.POSITIVE_INFINITY) return Number.MAX_SAFE_INTEGER
  if (!Number.isFinite(timeout)) return 0

  return Math.max(0, timeout)
}
