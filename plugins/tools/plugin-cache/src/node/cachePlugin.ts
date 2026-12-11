import ci from 'ci-info'
import type { Plugin } from 'vuepress/core'

import { highlightCache } from './highlightCache.js'
import type { RenderCacheController } from './renderCache.js'
import {
  renderCacheWithFilesystem,
  renderCacheWithMemory,
} from './renderCache.js'

export interface CachePluginOptions {
  /**
   * Cache type
   *
   * - Using memory caching can achieve the best optimization effects, but the
   *   cost increases as the project grows, occupying more content, suitable for
   *   projects with fewer pages.
   * - For complex projects with many pages, it is recommended to use file
   *   caching.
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
 * Cache markdown rendering, optimize compilation speed.
 *
 * This plugin is recommended to be placed after all other plugins to ensure
 * maximum utilization of the cache.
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
