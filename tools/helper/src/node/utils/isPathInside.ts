import { path } from 'vuepress/utils'

/**
 * Check whether a path is a directory or is inside the directory
 *
 * The check is safe on Windows: when the two paths are on different drives or
 * one of them is a UNC share, `path.win32.relative` returns an absolute path,
 * which is rejected here. `isChildPath` from `vuepress/utils` only looks at the
 * `..` prefix of the relative path, so it treats such a path as a child.
 *
 * 检查路径是否为目录本身或位于目录内
 *
 * 该检查在 Windows 上是安全的：当两个路径位于不同盘符，或其中一个是 UNC 共享路径时，`path.win32.relative`
 * 会返回绝对路径，此处的判断会将其视为不包含。`vuepress/utils` 的 `isChildPath` 只检查相对路径的 `..`
 * 前缀，因此会把这类路径当作子路径。
 *
 * @example
 *   isPathInside('/site/dist/index.html', '/site/dist') // true
 *   isPathInside('/site/dist', '/site/dist') // true
 *   isPathInside('/site/other/index.html', '/site/dist') // false
 *
 * @param child - The path to check / 要检查的路径
 * @param parent - The directory that should contain the path / 应包含该路径的目录
 * @param pathImpl - The path implementation, defaults to the platform one /
 *   路径实现，默认为当前平台的实现
 * @returns Whether the path is the directory itself or is inside it /
 *   路径是否为目录本身或位于目录内
 */
export const isPathInside = (
  child: string,
  parent: string,
  pathImpl: Pick<typeof path.win32, 'isAbsolute' | 'relative' | 'sep'> = path,
): boolean => {
  const relativePath = pathImpl.relative(parent, child)

  return (
    relativePath === '' ||
    (relativePath !== '..' &&
      !relativePath.startsWith(`..${pathImpl.sep}`) &&
      // a different Windows drive or a UNC share makes `relative` absolute
      !pathImpl.isAbsolute(relativePath))
  )
}
