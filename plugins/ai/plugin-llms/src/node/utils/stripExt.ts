import { path } from 'vuepress/utils'

/**
 * Strip the file extension from a path
 *
 * A path without an extension, or a path ending with `/`, is returned as is.
 *
 * 移除路径中的文件扩展名
 *
 * 没有扩展名的路径，或以下列 `/` 结尾的路径，会原样返回。
 *
 * @example
 *   stripExt('/guide/index.html') // '/guide/index'
 *
 * @param filepath - File path to process / 要处理的文件路径
 * @returns Path without the extension / 移除扩展名后的路径
 */
export const stripExt = (filepath: string): string => {
  const ext = path.extname(filepath)

  if (ext === '' || filepath.endsWith('/')) return filepath

  return filepath.slice(0, -ext.length)
}
