import type { UpdatePageview } from './typings.js'

/**
 * Whether pageviews are supported
 *
 * The plugin has no comment provider that counts pageviews in this entry, so it
 * is always `false`.
 *
 * 是否支持访问量统计
 *
 * 该入口下插件没有可统计访问量的评论服务，因此始终为 `false`。
 */
export const isSupported = false

/**
 * Use pageview counter, which does nothing here
 *
 * 使用访问量计数器，此入口下不执行任何操作
 *
 * @example
 *   const updatePageview = usePageview()
 *
 * @returns Pageview updater that does nothing / 不执行任何操作的访问量更新函数
 */
export const usePageview = (): UpdatePageview => () => {
  // do nothing
}
