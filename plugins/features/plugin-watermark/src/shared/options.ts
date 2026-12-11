import type { PageFrontmatter } from 'vuepress/shared'
import type { WatermarkOptions as _WatermarkRawOptions } from 'watermark-js-plus'

/**
 * Watermark options that can be defined in the config file
 *
 * 可以在配置文件中定义的水印选项
 *
 * Callbacks and the parent element are omitted, because they cannot be
 * serialized to the client.
 *
 * 由于无法序列化到客户端，回调函数与父元素已被排除。
 */
export type WatermarkPureOptions = Omit<
  Partial<_WatermarkRawOptions>,
  | 'extraDrawFunc'
  | 'onBeforeDestroy'
  | 'onDestroyed'
  | 'onObserveError'
  | 'onSuccess'
  | 'parent'
> & {
  /**
   * Watermark parent selector
   *
   * 水印父元素选择器
   *
   * @default 'body'
   */
  parent?: 'body' | (string & { __z_ignore?: never })
}

/**
 * Frontmatter of `@vuepress/plugin-watermark`
 *
 * `@vuepress/plugin-watermark` 的 frontmatter
 */
export interface WatermarkPluginFrontmatter extends PageFrontmatter {
  /**
   * Whether to enable the watermark on this page
   *
   * 该页面是否启用水印
   *
   * Pass an object to override the watermark options of this page.
   *
   * 传入对象可以覆盖该页面的水印选项。
   */
  watermark?: WatermarkPureOptions | boolean
}
