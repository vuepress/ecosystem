import { isPathInside } from '@vuepress/helper'
import { fs, path } from 'vuepress/utils'

/**
 * Options of `assertSafeOutputDir`
 *
 * `assertSafeOutputDir` 的选项
 */
export interface AssertSafeOutputDirOptions {
  /**
   * The output directory passed to the CLI, `undefined` to use the default one
   *
   * 传给 CLI 的输出目录，未传入时使用默认目录
   */
  output?: string
  /**
   * The source directory of the VuePress project
   *
   * VuePress 项目的源目录
   */
  sourceDir: string
  /**
   * The current working directory
   *
   * 当前工作目录
   *
   * @default process.cwd()
   */
  cwd?: string
  /**
   * The directory containing the user config file
   *
   * 用户配置文件所在的目录
   */
  configDir?: string
  /**
   * Whether a non-empty explicit output directory may be overwritten
   *
   * 是否允许覆盖显式指定的非空输出目录
   *
   * @default false
   */
  force?: boolean
}

/**
 * Resolve the absolute path of a path, and resolve the symlinks of the part
 * that already exists
 *
 * 解析路径的绝对路径，并解析已存在部分的软链接
 *
 * @param targetPath - The path to resolve / 要解析的路径
 * @returns The canonicalized absolute path / 规范化后的绝对路径
 */
const canonicalizePath = async (targetPath: string): Promise<string> => {
  const absolutePath = path.resolve(targetPath)

  if (await fs.pathExists(absolutePath)) return fs.realpath(absolutePath)

  const parentPath = path.dirname(absolutePath)

  // the root directory always exists, so this only guards against an infinite loop
  if (parentPath === absolutePath) return absolutePath

  return path.join(
    await canonicalizePath(parentPath),
    path.basename(absolutePath),
  )
}

/**
 * Resolve and validate the output directory of the redirect site
 *
 * The output directory is replaced after generating, so it must never overlap
 * the source directory, the working directory or the user config directory.
 * Descendants of the source directory are allowed, which keeps the default
 * `.vuepress/redirect` directory working.
 *
 * 解析并校验重定向站点的输出目录
 *
 * 输出目录在生成完成后会被替换，因此它不能与源目录、工作目录或用户配置目录重叠。 源目录的子目录是允许的，默认的 `.vuepress/redirect`
 * 目录因此仍然可用。
 *
 * @param options - The options to resolve and validate the output directory /
 *   解析并校验输出目录的选项
 * @returns The canonicalized absolute output directory / 规范化后的输出目录绝对路径
 * @throws {Error} If the output directory is unsafe to clear / 当输出目录不安全时抛出错误
 */
export const assertSafeOutputDir = async (
  options: AssertSafeOutputDirOptions,
): Promise<string> => {
  const {
    output,
    sourceDir,
    cwd = process.cwd(),
    configDir,
    force = false,
  } = options

  const resolvedSourceDir = await canonicalizePath(sourceDir)
  const resolvedCwd = await canonicalizePath(cwd)
  const defaultOutputDir = await canonicalizePath(
    path.join(resolvedSourceDir, '.vuepress', 'redirect'),
  )
  const outputDir = output
    ? await canonicalizePath(path.resolve(cwd, output))
    : defaultOutputDir
  const isDefaultOutputDir = outputDir === defaultOutputDir

  // never clear the source directory or one of its ancestors
  if (isPathInside(resolvedSourceDir, outputDir)) {
    throw new Error(
      `Refusing to clear "${outputDir}": it is the source directory or an ancestor of it. ` +
        'Choose an output directory inside the source directory, such as the default ".vuepress/redirect".',
    )
  }

  // never clear the working directory or one of its ancestors
  if (isPathInside(resolvedCwd, outputDir)) {
    throw new Error(
      `Refusing to clear "${outputDir}": it is the working directory or an ancestor of it. ` +
        'Choose a dedicated output directory, such as the default ".vuepress/redirect" inside the source directory.',
    )
  }

  // never clear the directory holding the user config file or one of its ancestors
  if (configDir) {
    const resolvedConfigDir = await canonicalizePath(configDir)

    if (isPathInside(resolvedConfigDir, outputDir)) {
      throw new Error(
        `Refusing to clear "${outputDir}": it is the directory of the user config file or an ancestor of it. ` +
          'The user config file must never be deleted.',
      )
    }
  }

  if (await fs.pathExists(outputDir)) {
    const stats = await fs.stat(outputDir)

    if (!stats.isDirectory()) {
      throw new Error(
        `Refusing to clear "${outputDir}": it exists and is not a directory.`,
      )
    }

    // the default output directory is a dedicated generated directory, but any
    // other non-empty output directory is only overwritten on explicit request
    if (
      !isDefaultOutputDir &&
      !force &&
      (await fs.readdir(outputDir)).length > 0
    ) {
      throw new Error(
        `Refusing to clear the non-empty output directory "${outputDir}". ` +
          'Pass --force to overwrite it.',
      )
    }
  }

  return outputDir
}
