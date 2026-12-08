import path from 'node:path'

const windowsDrivePattern = /^[A-Za-z]:[\\/]/u

const isWindowsPath = (filepath: string): boolean =>
  windowsDrivePattern.test(filepath) || filepath.includes('\\')

/**
 * Resolve the path reported by a file watcher into a POSIX relative path
 *
 * 将文件监视器报告的路径解析为 POSIX 相对路径
 *
 * A watcher may report an absolute path or a path relative to the watched
 * directory, using either POSIX or Windows separators. The result is always
 * relative to `sourceDir` and uses `/`, so that it can be matched by the
 * `picomatch` patterns of the plugin options. A path that escapes `sourceDir`
 * keeps its `..` prefix.
 *
 * 文件监视器可能报告绝对或相对路径，并使用 POSIX 或 Windows 分隔符。
 *
 * 结果相对于 `sourceDir` 且使用 `/`；越界路径保留 `..`。
 *
 * @param sourceDir - Directory being watched / 被监视的目录
 * @param filepath - Path reported by the watcher / 文件监视器报告的路径
 * @returns POSIX relative path / POSIX 相对路径
 */
export const getRelativePath = (
  sourceDir: string,
  filepath: string,
): string => {
  const isWindows = isWindowsPath(sourceDir) || isWindowsPath(filepath)

  const relativePath = isWindows
    ? path.win32.relative(sourceDir, path.win32.resolve(sourceDir, filepath))
    : path.relative(sourceDir, path.resolve(sourceDir, filepath))

  return relativePath.replaceAll('\\', '/')
}
