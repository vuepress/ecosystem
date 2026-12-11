import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

/**
 * Package manager name
 *
 * 包管理器名称
 */
export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn'

/**
 * Detected package manager name
 *
 * Yarn Classic (`1.x`) shares the `yarn` binary with Yarn Berry, but it does
 * not provide the same commands. It is therefore reported as `yarn1` by the
 * detection functions, while `PackageManager` only contains the package
 * managers that own their binary.
 *
 * 检测到的包管理器名称
 *
 * Yarn 经典版（`1.x`）与 Yarn Berry 共用 `yarn` 二进制文件，但二者提供的命令并不相同。因此在检测结果中以 `yarn1`
 * 表示，而 `PackageManager` 只包含拥有自己二进制文件的包管理器。
 */
export type DetectedPackageManager = PackageManager | 'yarn1'

const PACKAGE_MANAGERS = new Set<string>(['bun', 'npm', 'pnpm', 'yarn'])

const globalCache = new Map<string, boolean>()
const localCache = new Map<string, DetectedPackageManager | null>()

const localCacheKey = (
  scope: 'lock' | 'setting',
  cwd: string,
  deep: boolean,
): string => `${scope}:${deep ? 'deep' : 'shallow'}:${cwd}`

const PACKAGE_CONFIG = 'package.json'
const NPM_LOCK = 'package-lock.json'
const YARN_LOCK = 'yarn.lock'
const PNPM_LOCK = 'pnpm-lock.yaml'
const BUN_LOCK = 'bun.lockb'
const BUN_TEXT_LOCK = 'bun.lock'

const YARN_CLASSIC_LOCKFILE = 'yarn lockfile v1'

const isPackageManager = (value: string): value is PackageManager =>
  PACKAGE_MANAGERS.has(value)

/**
 * Get the executable name of a package manager
 *
 * Yarn Classic has no binary of its own, it runs the `yarn` binary with a `1.x`
 * version.
 *
 * 获取包管理器的可执行文件名
 *
 * Yarn 经典版没有自己的二进制文件，它运行的是 `1.x` 版本的 `yarn` 二进制文件。
 *
 * @example
 *   getPackageManagerBinary('yarn1') // 'yarn'
 *
 * @param packageManager - Package manager / 包管理器
 * @returns The executable name / 可执行文件名
 */
export const getPackageManagerBinary = (
  packageManager: DetectedPackageManager,
): string => (packageManager === 'yarn1' ? 'yarn' : packageManager)

/**
 * Get the command and arguments for running a package manager
 *
 * On Windows, the package managers are `.cmd` shims that can only be started
 * through a shell, and passing an argument array to a shell triggers the
 * Node.js DEP0190 warning. The whole command is therefore passed as a single
 * string there. The arguments are always constants instead of user input, so
 * joining them is safe.
 *
 * 获取运行包管理器的命令与参数
 *
 * 在 Windows 上，包管理器是只能通过 shell 启动的 `.cmd` 垫片，而向 shell 传递参数数组会触发 Node.js 的
 * DEP0190 警告。因此在那里把整条命令作为单个字符串传递。参数始终是常量而不是用户输入，所以拼接是安全的。
 *
 * @example
 *   getSpawnCommand('pnpm', ['install'])
 *
 * @param packageManager - Package manager / 包管理器
 * @param args - Arguments of the command / 命令参数
 * @param platform - Platform to build the command for / 构建命令的平台
 * @returns The command, its arguments and whether a shell is needed /
 *   命令、参数以及是否需要 shell
 */
export const getSpawnCommand = (
  packageManager: DetectedPackageManager,
  args: string[],
  platform: NodeJS.Platform = process.platform,
): { args: string[]; command: string; shell: boolean } => {
  const binary = getPackageManagerBinary(packageManager)

  return platform === 'win32'
    ? { args: [], command: [binary, ...args].join(' '), shell: true }
    : { args, command: binary, shell: false }
}

const isInstalled = (packageManager: DetectedPackageManager): boolean => {
  try {
    const { args, command, shell } = getSpawnCommand(packageManager, [
      '--version',
    ])

    const result = spawnSync(command, args, { shell })

    // Yarn Classic shares the `yarn` binary, so the version tells them apart.
    if (packageManager === 'yarn1')
      return result.stdout?.toString().trim().startsWith('1.') ?? false

    return result.status === 0
  } catch {
    return false
  }
}

/**
 * Check if a package manager is installed globally
 *
 * Yarn Classic is only reported as installed when the installed `yarn` binary
 * is a `1.x` version.
 *
 * 检查包管理器是否已全局安装
 *
 * 仅当已安装的 `yarn` 二进制文件是 `1.x` 版本时，才会认为 Yarn 经典版已安装。
 *
 * @example
 *   isPackageManagerInstalled('pnpm')
 *
 * @param packageManager - Package manager / 包管理器
 * @returns Whether the package manager is installed / 包管理器是否已安装
 */
export const isPackageManagerInstalled = (
  packageManager: DetectedPackageManager,
): boolean => {
  const key = `global:${packageManager}`

  const status = globalCache.get(key)

  if (status != null) return status

  const installed = isInstalled(packageManager)

  globalCache.set(key, installed)

  return installed
}

const readPackageManagerSetting = (
  dir: string,
): DetectedPackageManager | null => {
  const configPath = path.resolve(dir, PACKAGE_CONFIG)

  if (!existsSync(configPath)) return null

  try {
    const { packageManager } = JSON.parse(
      readFileSync(configPath, 'utf-8'),
    ) as Record<string, unknown>

    if (typeof packageManager !== 'string') return null

    const [name, version] = packageManager.split('@')

    // Ignore an unknown or crafted package manager, and keep searching the
    // parents instead of running it as a command later.
    if (!isPackageManager(name)) return null

    // `yarn` without a version cannot tell Yarn Classic and Berry apart, so
    // let the lock file and the installed version decide.
    if (name === 'yarn' && !version) return null

    // Yarn Classic shares the `yarn` binary but uses different commands.
    return name === 'yarn' && version.startsWith('1.') ? 'yarn1' : name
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
 * Yarn Classic is reported as `yarn1`.
 *
 * The result, including a miss, is cached per directory and `deep` value for
 * the lifetime of the process.
 *
 * 获取 package.json 中的包管理器设置
 *
 * 优先检查 `cwd` 自己的 package.json。开启 `deep` 时会逐级向上搜索到根目录，第一个声明了 `packageManager` 的
 * package.json 生效。
 *
 * 结果（包括未找到）会按目录与 `deep` 值在进程内缓存。
 *
 * Yarn 经典版会以 `yarn1` 返回。
 *
 * @example
 *   getPackageManagerSetting()
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The detected package manager / 检测到的包管理器
 */
export const getPackageManagerSetting = (
  cwd = process.cwd(),
  deep = true,
): DetectedPackageManager | null => {
  const key = localCacheKey('setting', cwd, deep)

  if (localCache.has(key)) return localCache.get(key) ?? null

  let type = readPackageManagerSetting(cwd)

  if (deep) {
    let dir = cwd

    while (!type && dir !== path.dirname(dir)) {
      dir = path.dirname(dir)
      type = readPackageManagerSetting(dir)
    }
  }

  localCache.set(key, type)

  return type
}

const getLockFileTypeInDir = (dir: string): DetectedPackageManager | null => {
  // Maintained package managers come first. Yarn Classic reached its end of
  // life and has known security vulnerabilities, so it is only reported when
  // no maintained package manager can be detected.
  if (existsSync(path.resolve(dir, PNPM_LOCK))) return 'pnpm'

  const yarnLock = path.resolve(dir, YARN_LOCK)
  let isYarnClassic = false

  if (existsSync(yarnLock)) {
    try {
      isYarnClassic = readFileSync(yarnLock, 'utf-8').includes(
        YARN_CLASSIC_LOCKFILE,
      )
    } catch {
      // An unreadable lock file cannot be told apart, so assume Yarn Berry
      isYarnClassic = false
    }

    if (!isYarnClassic) return 'yarn'
  }

  if (
    existsSync(path.resolve(dir, BUN_LOCK)) ||
    existsSync(path.resolve(dir, BUN_TEXT_LOCK))
  )
    return 'bun'

  if (existsSync(path.resolve(dir, NPM_LOCK))) return 'npm'

  return isYarnClassic ? 'yarn1' : null
}

/**
 * Get the type of lock file
 *
 * Within a directory, the lock files of the maintained package managers are
 * checked in the order pnpm, Yarn Berry, Bun and npm. The content of
 * `yarn.lock` is checked to tell Yarn Berry and Yarn Classic apart, and Yarn
 * Classic is only reported when no maintained package manager is detected.
 *
 * The result, including a miss, is cached per directory and `deep` value for
 * the lifetime of the process.
 *
 * 获取锁文件的类型
 *
 * 在同一个目录中，按 pnpm、Yarn Berry、Bun、npm 的顺序检查仍在维护的包管理器的锁文件。会检查 `yarn.lock` 的内容，以区分
 * Yarn Berry 与 Yarn 经典版，并且只有在没有检测到仍在维护的包管理器时才会返回 Yarn 经典版。
 *
 * 结果（包括未找到）会按目录与 `deep` 值在进程内缓存。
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
): DetectedPackageManager | null => {
  const key = localCacheKey('lock', cwd, deep)

  if (localCache.has(key)) return localCache.get(key) ?? null

  let type = getLockFileTypeInDir(cwd)

  if (!type && deep) {
    let dir = cwd

    while (dir !== path.dirname(dir)) {
      dir = path.dirname(dir)

      type = getLockFileTypeInDir(dir)

      if (type) break
    }
  }

  localCache.set(key, type)

  return type
}

/**
 * Detect the package manager used in the current project
 *
 * The `packageManager` field of package.json is checked first, then the lock
 * file, and finally the globally installed package managers.
 *
 * The `packageManager` field always wins over the lock file. Among the lock
 * files, pnpm, Yarn Berry, Bun and npm are preferred over Yarn Classic, which
 * reached its end of life.
 *
 * 检测当前项目使用的包管理器
 *
 * 优先检查 package.json 的 `packageManager` 字段，然后是锁文件，最后是全局安装的包管理器。
 *
 * `packageManager` 字段总是优先于锁文件。在锁文件之间，优先使用 pnpm、Yarn Berry、Bun 和 npm，而不是已经停止维护的
 * Yarn 经典版。
 *
 * @example
 *   getPackageManager()
 *
 * @param cwd - Current working directory / 当前工作目录
 * @param deep - Whether to search in parent directories / 是否在父目录中搜索
 * @returns The detected package manager / 检测到的包管理器
 */
export const getPackageManager = (
  cwd = process.cwd(),
  deep = true,
): DetectedPackageManager =>
  getPackageManagerSetting(cwd, deep) ??
  getTypeofLockFile(cwd, deep) ??
  (isPackageManagerInstalled('pnpm')
    ? 'pnpm'
    : isPackageManagerInstalled('yarn1')
      ? 'yarn1'
      : isPackageManagerInstalled('yarn')
        ? 'yarn'
        : isPackageManagerInstalled('bun')
          ? 'bun'
          : 'npm')
