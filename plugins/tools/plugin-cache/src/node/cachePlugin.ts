import ci from 'ci-info'
import type { Plugin } from 'vuepress/core'

import { highlightCache } from './highlightCache.js'
import type { RenderCacheController } from './renderCache.js'
import {
  renderCacheWithFilesystem,
  renderCacheWithMemory,
} from './renderCache.js'

/**
 * Options for `@vuepress/plugin-cache`
 *
 * `@vuepress/plugin-cache` 的选项
 */
export interface CachePluginOptions {
  /**
   * Cache type
   *
   * - Using memory caching can achieve the best optimization effects, but the
   *   cost increases as the project grows, occupying more memory, suitable for
   *   projects with fewer pages.
   * - For complex projects with many pages, it is recommended to use file
   *   caching.
   *
   * 缓存类型
   *
   * - `'memory'`：内存缓存，可以获得最佳的优化效果，但随着项目规模增长会占用更多内存，适合页面较少的项目。
   * - `'filesystem'`：文件系统缓存，建议用于包含许多页面的复杂项目。
   *
   * @default 'memory'
   */
  type?: 'filesystem' | 'memory'

  /**
   * Whether to enable the cache in CI environment.
   *
   * 是否在 CI 环境中启用缓存。
   *
   * @default false
   */
  enableInCI?: boolean

  /**
   * @deprecated Use `enableInCI` instead. It logs a warning and will be
   *   removed in 2.0.0 stable; it stays compatible during the 2.0 rc series.
   *
   * Whether to enable the cache in CI environment.
   *
   * 是否在 CI 环境中启用缓存。
   */
  enableInCi?: boolean
}
/**
 * Cache markdown rendering to speed up subsequent builds
 *
 * 缓存 Markdown 渲染结果，以加快后续构建
 *
 * This plugin is recommended to be placed after all other plugins to ensure
 * maximum utilization of the cache.
 *
 * 建议将该插件放在所有其他插件之后，以确保最大程度地利用缓存。
 *
 * @example
 *   import { cachePlugin } from '@vuepress/plugin-cache'
 *
 *   export default {
 *     plugins: [
 *       // ... other plugins
 *       cachePlugin(),
 *     ],
 *   }
 */
export const cachePlugin = (options: CachePluginOptions = {}): Plugin => {
  const {
    type,
    // oxlint-disable-next-line typescript/no-deprecated
    enableInCi,
    enableInCI = enableInCi ?? false,
  } = options

  if (Object.hasOwn(options, 'enableInCi')) {
    // oxlint-disable-next-line no-console
    console.warn(
      '[@vuepress/plugin-cache] `enableInCi` is deprecated and will be removed in 2.0.0 stable; it stays compatible during the 2.0 rc series. Use `enableInCI` instead.',
    )
  }

  const plugin: Plugin = {
    name: '@vuepress/plugin-cache',
  }

  if (ci.isCI && !enableInCI) return plugin

  let controller: RenderCacheController | null = null

  return {
    ...plugin,

    async extendsMarkdown(md, app) {
      highlightCache(md, app)

      controller = await (
        type === 'filesystem'
          ? renderCacheWithFilesystem
          : renderCacheWithMemory
      )(md, app)
    },

    /*
     * `onInitialized` runs after the pages are resolved, so the entries of a
     * deleted page can be removed before the build renders the existing ones.
     */
    async onInitialized(app) {
      await controller?.prune(
        app.pages
          .map(({ filePathRelative }) => filePathRelative)
          .filter((filepath): filepath is string => filepath != null),
      )
    },

    /*
     * `onGenerated` runs at the end of a build, once every page is rendered.
     * The debounced write must not be lost when the process exits.
     */
    async onGenerated() {
      await controller?.flush()
    },
  }
}
