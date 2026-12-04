import { spawnSync } from 'node:child_process'

import { fs, path } from 'vuepress/utils'

export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn'

const PACKAGE_MANAGERS = new Set(['bun', 'npm', 'pnpm', 'yarn'])

const globalCache = new Map<string, boolean>()
const localCache = new Map<string, PackageManager>()

const PACKAGE_CONFIG = 'package.json'
const NPM_LOCK = 'package-lock.json'
const YARN_LOCK = 'yarn.lock'
const PNPM_LOCK = 'pnpm-lock.yaml'
const BUN_LOCK = 'bun.lockb'
const BUN_TEXT_LOCK = 'bun.lock'

const isPackageManager = (value: string): value is PackageManager =>
  PACKAGE_MANAGERS.has(value)

const isInstalled = (packageManager: PackageManager): boolean => {
  try {
    // Windows can only start the `.cmd` shims through a shell, and passing an
    // argument array to a shell triggers the Node.js DEP0190 warning.
    const isWindows = process.platform === 'win32'

    return (
      spawnSync(
        isWindows ? `${packageManager} --version` : packageManager,
        isWindows ? [] : ['--version'],
        {
          shell: isWindows,
          stdio: 'ignore',
        },
      ).status === 0
    )
  } catch {
    return false
  }
}

/**
 * Check if a package manager is installed globally.
 *
 * 检查包管理器是否已全局安装
 *
 * @param packageManager - Package manager / 包管理器
 * @returns Whether the package manager is installed / 包管理器是否已安装
 */
export const isPackageManagerInstalled = (
  packageManager: PackageManager,
): boolean => {
  const key = `global:${packageManager}`

  const status = globalCache.get(key)

  if (status != null) return status

  if (isInstalled(packageManager)) {
    globalCache.set(key, true)

    return true
  }

  return false
}

const readPackageManagerSetting = (dir: string): PackageManager | null => {
  const configPath = path.resolve(dir, PACKAGE_CONFIG)

  if (!fs.existsSync(configPath)) return null

  try {
    const { packageManager } = JSON.parse(
      fs.readFileSync(configPath, 'utf-8'),
    ) as Record<string, unknown>

    if (typeof packageManager !== 'string') return null

    const [name, version] = packageManager.split('@')

    // Ignore an unknown or crafted package manager, and keep searching the
    // parents instead of running it as a command later.
    if (!isPackageManager(name)) return null

    // `yarn` without a version cannot tell Yarn Classic and Berry apart
    return name === 'yarn' && !version ? null : name
  } catch {
    // Ignore an invalid package.json, and keep searching the parents
    return null
  }
}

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
 * package.json 生效。
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The type of package manager / 包管理器类型
 */
export const getPackageManagerSetting = (
  cwd = process.cwd(),
  deep = true,
): PackageManager | null => {
  const key = `package:${cwd}`

  const status = localCache.get(key)

  if (status != null) return status

  let type = readPackageManagerSetting(cwd)

  if (deep) {
    let dir = cwd

    while (!type && dir !== path.dirname(dir)) {
      dir = path.dirname(dir)
      type = readPackageManagerSetting(dir)
    }
  }

  if (!type) return null

  localCache.set(key, type)

  return type
}

const getLockFileTypeInDir = (dir: string): PackageManager | null => {
  if (fs.existsSync(path.resolve(dir, PNPM_LOCK))) return 'pnpm'
  if (fs.existsSync(path.resolve(dir, YARN_LOCK))) return 'yarn'
  if (
    fs.existsSync(path.resolve(dir, BUN_LOCK)) ||
    fs.existsSync(path.resolve(dir, BUN_TEXT_LOCK))
  )
    return 'bun'
  if (fs.existsSync(path.resolve(dir, NPM_LOCK))) return 'npm'
  return null
}

/**
 * Get the type of lock file.
 *
 * 获取锁文件的类型
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The type of lock file / 锁文件类型
 */
export const getTypeofLockFile = (
  cwd = process.cwd(),
  deep = true,
): PackageManager | null => {
  const key = `local:${cwd}`

  const status = localCache.get(key)

  if (status != null) return status

  let type = getLockFileTypeInDir(cwd)

  if (type) {
    localCache.set(key, type)
    return type
  }

  if (deep) {
    let dir = cwd

    while (dir !== path.dirname(dir)) {
      dir = path.dirname(dir)
      type = getLockFileTypeInDir(dir)

      if (type) {
        localCache.set(key, type)
        return type
      }
    }
  }

  return null
}

/**
 * Detect the package manager used in the current project.
 *
 * 检测当前项目使用的包管理器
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
