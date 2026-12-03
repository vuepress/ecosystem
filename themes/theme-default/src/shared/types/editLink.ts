import type { EditLink as HelperEditLink } from '@vuepress/theme-helper/shared'

import type { ThemePageData } from './page.js'

// prev-next -----------------------------------------------------------------

/** The previous/next page labels / 上一页/下一页标签 */
export interface DocFooter {
  /** Custom label for previous page button / 上一页按钮的自定义标签 */
  prev?: string | boolean

  /** Custom label for next page button / 下一页按钮的自定义标签 */
  next?: string | boolean
}
// edit link -----------------------------------------------------------------

/**
 * The edit link config / 编辑链接配置
 *
 * The shape is shared with `@vuepress/theme-helper`, so a theme can reuse it.
 * 该结构由 `@vuepress/theme-helper` 提供，主题之间可以复用。
 */
export type EditLink = HelperEditLink<ThemePageData>
