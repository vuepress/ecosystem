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

/** The edit link config / 编辑链接配置 */
export interface EditLink {
  /** Pattern for edit link / 编辑链接的模式 */
  pattern: string | ((payload: ThemePageData) => string)

  /** Custom text for edit link / 编辑链接的自定义文本 */
  text?: string
}
