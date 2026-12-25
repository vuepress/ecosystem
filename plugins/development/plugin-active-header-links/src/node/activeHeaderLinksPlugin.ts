import { addViteSsrNoExternal } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

const __dirname = import.meta.dirname

/**
 * Options for `@vuepress/plugin-active-header-links`
 *
 * `@vuepress/plugin-active-header-links` 的选项
 */
export interface ActiveHeaderLinksPluginOptions {
  /**
   * Selector of header link
   *
   * If a header anchor does not have a corresponding header link, this plugin
   * won't change the route hash to that anchor when scrolling to it.
   *
   * 标题链接的选择器
   *
   * 如果一个标题锚点没有对应的标题链接，那么即使滚动到该标题锚点，该插件也不会将路由哈希更改为该锚点。
   *
   * @default 'a.vp-sidebar-item'
   */
  headerLinkSelector?: string

  /**
   * Selector of header anchor
   *
   * You usually do not need to set this option, unless the class name of the
   * header anchor is changed by `markdown.anchor`.
   *
   * 标题锚点的选择器
   *
   * 通常你不需要设置该选项，除非你通过 `markdown.anchor` 修改了标题锚点的类名。
   *
   * @default '.header-anchor'
   */
  headerAnchorSelector?: string

  /**
   * The delay of the debounced scroll event listener (in millisecond)
   *
   * 滚动事件监听器的防抖延迟，单位为毫秒
   *
   * @default 200
   */
  delay?: number

  /**
   * Pixel offset when a header anchor to be determined as active
   *
   * 判定标题锚点是否为激活状态时使用的偏移量，单位为像素
   *
   * @default 5
   */
  offset?: number
}

/**
 * Active header links plugin
 *
 * 标题链接激活插件
 *
 * Track the page scroll position and update the route hash to the active header
 * anchor.
 *
 * 监听页面滚动位置，并将路由哈希更新为当前激活的标题锚点。
 *
 * @example
 *   import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
 *
 *   export default {
 *     plugins: [
 *       activeHeaderLinksPlugin({
 *         headerLinkSelector: 'a.vp-sidebar-item',
 *         headerAnchorSelector: '.header-anchor',
 *       }),
 *     ],
 *   }
 */
export const activeHeaderLinksPlugin = ({
  headerLinkSelector = 'a.vp-sidebar-item',
  headerAnchorSelector = '.header-anchor',
  delay = 200,
  offset = 5,
}: ActiveHeaderLinksPluginOptions = {}): Plugin => ({
  name: '@vuepress/plugin-active-header-links',

  clientConfigFile: path.resolve(__dirname, '../client/config.js'),

  define: {
    __AHL_HEADER_LINK_SELECTOR__: headerLinkSelector,
    __AHL_HEADER_ANCHOR_SELECTOR__: headerAnchorSelector,
    __AHL_DELAY__: delay,
    __AHL_OFFSET__: offset,
  },

  extendsBundlerOptions: (bundlerOptions, app) => {
    addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
  },
})
