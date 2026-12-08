import { path } from 'vuepress/utils'

/**
 * Check whether a file path is strictly inside a directory
 *
 * `isChildPath` from `vuepress/utils` cannot be used instead:
 * `path.win32.relative` returns an absolute path when both paths are on
 * different drives or a UNC share is involved, and `isChildPath` treats
 * anything that does not start with `..` as a child in that case.
 *
 * 检查文件路径是否严格位于目录内
 *
 * 不能用 `vuepress/utils` 的 `isChildPath` 代替：当两个路径位于不同盘符或涉及 UNC
 * 共享路径时，`path.win32.relative` 会返回绝对路径，而 `isChildPath` 会把所有不以 `..` 开头的路径都视为子路径。
 *
 * @param child - The path to check / 要检查的路径
 * @param parent - The directory that should contain the path / 应包含该路径的目录
 * @param pathImpl - The path implementation, defaults to the platform one /
 *   路径实现，默认为当前平台的实现
 * @returns Whether the path is strictly inside the directory / 路径是否严格位于目录内
 */
export const isPathInside = (
  child: string,
  parent: string,
  pathImpl: Pick<typeof path.win32, 'isAbsolute' | 'relative' | 'sep'> = path,
): boolean => {
  const relativePath = pathImpl.relative(parent, child)

  return (
    relativePath !== '' &&
    relativePath !== '..' &&
    !relativePath.startsWith(`..${pathImpl.sep}`) &&
    // a different Windows drive or a UNC share makes `relative` absolute
    !pathImpl.isAbsolute(relativePath)
  )
}
