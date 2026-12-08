import type { Stats } from 'node:fs'

import { picomatch } from 'vuepress/utils'

import { getRelativePath } from './getRelativePath.js'

/**
 * Options of the watcher filter
 *
 * 文件监视器过滤器的选项
 */
export interface CreateIgnoredOptions {
  /**
   * Directory being watched
   *
   * 被监视的目录
   */
  sourceDir: string
  /**
   * Temporary directory of VuePress
   *
   * VuePress 的临时目录
   */
  tempDir: string
  /**
   * Cache directory of VuePress
   *
   * VuePress 的缓存目录
   */
  cacheDir: string
  /**
   * Page patterns of VuePress
   *
   * VuePress 的页面模式
   */
  pagePatterns: string[]
}

/**
 * Create the `ignored` filter of the watcher
 *
 * 创建文件监视器的 `ignored` 过滤器
 *
 * The watcher reports absolute paths, while the page patterns are written
 * against the source directory and separated by `/`. Every path is therefore
 * resolved into a POSIX relative path before matching.
 *
 * 文件监视器报告绝对路径，而页面模式基于源目录并以 `/` 分隔，因此匹配前会先解析为 POSIX 相对路径。
 *
 * @param options - Options of the watcher filter / 文件监视器过滤器的选项
 * @returns The `ignored` filter / `ignored` 过滤器
 */
export const createIgnored = ({
  sourceDir,
  tempDir,
  cacheDir,
  pagePatterns,
}: CreateIgnoredOptions): ((filepath: string, stats?: Stats) => boolean) => {
  const ignorePatterns: string[] = []
  const pagePathPatterns: string[] = []

  for (const pattern of pagePatterns) {
    if (pattern.startsWith('!')) ignorePatterns.push(pattern.slice(1))
    else pagePathPatterns.push(pattern)
  }

  const ignoreMatcher = picomatch(ignorePatterns)
  const pageMatcher = picomatch(pagePathPatterns)

  const relativeTempDir = getRelativePath(sourceDir, tempDir)
  const relativeCacheDir = getRelativePath(sourceDir, cacheDir)

  return (filepath, stats) => {
    const relativePath = getRelativePath(sourceDir, filepath)

    // This is important so that folders like node_modules will be ignored immediately without traversing their children
    if (ignoreMatcher(relativePath)) return true

    if (stats?.isDirectory()) {
      return (
        relativePath === relativeTempDir || relativePath === relativeCacheDir
      )
    }
    const isFile = Boolean(stats?.isFile())

    if (
      relativePath.includes('.vuepress') ||
      (isFile && !relativePath.endsWith('.md'))
    )
      return true

    return isFile && !pageMatcher(relativePath)
  }
}
