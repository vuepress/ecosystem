import type { GetHeadersOptions } from '@vuepress/helper'

import type { TocRenderOptions } from '../shared/index.js'

/**
 * Options for `@vuepress/plugin-toc`
 *
 * `@vuepress/plugin-toc` 的选项
 */
export interface TocPluginOptions {
  /**
   * Specify the name of the TOC component
   *
   * 指定目录组件的名称
   *
   * @default 'Toc'
   */
  componentName?: string

  /**
   * Default headers options
   *
   * 默认的标题选项
   *
   * @default {}
   */
  headersOptions?: GetHeadersOptions

  /**
   * Default render options
   *
   * 默认的渲染选项
   *
   * @default {}
   */
  renderOptions?: TocRenderOptions

  // TODO: Remove in 2.0.0 stable
  /**
   * Default headers options
   *
   * 默认的标题选项
   *
   * @deprecated Use `headersOptions` instead. It logs a warning and will be
   *   removed in 2.0.0 stable; it stays compatible during the 2.0 rc series.
   */
  headerOptions?: GetHeadersOptions
  /**
   * Default render options
   *
   * 默认的渲染选项
   *
   * @deprecated Use `renderOptions` instead. It logs a warning and will be
   *   removed in 2.0.0 stable; it stays compatible during the 2.0 rc series.
   */
  defaultPropsOptions?: TocRenderOptions
  /**
   * Default render options
   *
   * 默认的渲染选项
   *
   * @deprecated Use `renderOptions` instead. It logs a warning and will be
   *   removed in 2.0.0 stable; it stays compatible during the 2.0 rc series.
   */
  propsOptions?: TocRenderOptions
}
