import path from 'node:path'

import type { AutoFrontmatterContext, AutoFrontmatterData } from '../types.js'

/**
 * Add the title from the filename when the frontmatter has no title
 *
 * 当 frontmatter 没有 title 时使用文件名添加标题
 *
 * @example
 *   ;({
 *     handle(data, context) {
 *       addTitleByFilename(data, context)
 *       // => data.title = 'foo'
 *       return data
 *     },
 *   })
 *
 * @param data - Auto frontmatter data / 自动 frontmatter 数据
 * @param context - Auto frontmatter context / 自动 frontmatter 上下文
 */
export const addTitleByFilename = (
  data: AutoFrontmatterData,
  { relativePath }: AutoFrontmatterContext,
): void => {
  if (data.title) return

  data.title = path.basename(relativePath, '.md')
}
