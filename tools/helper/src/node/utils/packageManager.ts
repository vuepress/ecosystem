import type {
  DetectedPackageManager,
  PackageManager,
} from '../packageManager.js'
import {
  getPackageManagerSetting as detectPackageManagerSetting,
  getTypeofLockFile as detectLockFileType,
  isPackageManagerInstalled as detectPackageManagerInstalled,
} from '../packageManager.js'

export type { PackageManager } from '../packageManager.js'

/**
 * Normalize the detected package manager to the base public type
 *
 * Yarn Classic is a `yarn` installation as far as this API is concerned.
 *
 * @param type - The detected package manager
 * @returns The package manager of the base public type
 */
const toPackageManager = (type: DetectedPackageManager): PackageManager =>
  type === 'yarn1' ? 'yarn' : type

/**
 * Check if a package manager is installed globally.
 *
 * 检查包管理器是否已全局安装
 *
 * @example
 *   isPackageManagerInstalled('pnpm')
 *
 * @param packageManager - Package manager / 包管理器
 * @returns Whether the package manager is installed / 包管理器是否已安装
 */
export const isPackageManagerInstalled = (
  packageManager: PackageManager,
): boolean => detectPackageManagerInstalled(packageManager)

/**
 * Get package manager setting in package.json
 *
 * The package.json of `cwd` is checked first. With `deep`, the parent
 * directories are searched one by one up to the filesystem root, and the first
 * package.json declaring `packageManager` wins.
 *
 * 获取 package.json 中的包管理器设置
 *
 * 优先检查 `cwd` 自己的 package.json。开启 `deep` 时会逐级向上搜索到根目录，第一个声明了 `packageManager` 的
 * package.json 生效。结果（包括未找到）会在进程内缓存。
 *
 * The result, including a miss, is cached for the lifetime of the process.
 *
 * @example
 *   getPackageManagerSetting()
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The type of package manager / 包管理器类型
 */
export const getPackageManagerSetting = (
  cwd = process.cwd(),
  deep = true,
): PackageManager | null => {
  const type = detectPackageManagerSetting(cwd, deep)

  return type && toPackageManager(type)
}

/**
 * Get the type of lock file.
 *
 * 获取锁文件的类型
 *
 * The result, including a miss, is cached for the lifetime of the process.
 *
 * 结果（包括未找到）会在进程内缓存。
 *
 * @example
 *   getTypeofLockFile()
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The type of lock file / 锁文件类型
 */
export const getTypeofLockFile = (
  cwd = process.cwd(),
  deep = true,
): PackageManager | null => {
  const type = detectLockFileType(cwd, deep)

  return type && toPackageManager(type)
}

/**
 * Detect the package manager used in the current project.
 *
 * 检测当前项目使用的包管理器
 *
 * @example
 *   getPackageManager()
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The type of package manager / 包管理器类型
 */
export const getPackageManager = (
  cwd = process.cwd(),
  deep = true,
): PackageManager =>
  getPackageManagerSetting(cwd, deep) ??
  getTypeofLockFile(cwd, deep) ??
  (isPackageManagerInstalled('pnpm')
    ? 'pnpm'
    : isPackageManagerInstalled('yarn')
      ? 'yarn'
      : isPackageManagerInstalled('bun')
        ? 'bun'
        : 'npm')
