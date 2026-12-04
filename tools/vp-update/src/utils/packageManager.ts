import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn' | 'yarn1'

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

/**
 * Get the executable name of a package manager.
 *
 * Yarn Classic is not a separate binary, it is the `yarn` binary with a 1.x
 * version.
 *
 * @param packageManager Package manager
 * @returns The executable name
 */
export const getPackageManagerBinary = (
  packageManager: PackageManager,
): string => (packageManager === 'yarn1' ? 'yarn' : packageManager)

/**
 * Get the command and arguments for running a package manager.
 *
 * On Windows, the package managers are `.cmd` shims that can only be started
 * through a shell, and passing an argument array to a shell triggers the
 * Node.js DEP0190 warning. The whole command is therefore passed as a single
 * string there. The arguments are always constants instead of user input, so
 * joining them is safe.
 *
 * @param packageManager Package manager
 * @param args Arguments of the command
 * @param platform Platform to build the command for
 * @returns The command, its arguments and whether a shell is needed
 */
export const getSpawnCommand = (
  packageManager: PackageManager,
  args: string[],
  platform: NodeJS.Platform = process.platform,
): { args: string[]; command: string; shell: boolean } => {
  const binary = getPackageManagerBinary(packageManager)

  return platform === 'win32'
    ? { args: [], command: [binary, ...args].join(' '), shell: true }
    : { args, command: binary, shell: false }
}

const isInstalled = (packageManager: PackageManager): boolean => {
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
 * Check if a package manager is installed globally.
 *
 * @param packageManager Package manager
 * @returns Whether the package manager is installed globally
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
 * @param cwd Current working directory
 * @param deep Whether to search in parent directories
 * @returns The type of package manager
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
  if (existsSync(path.resolve(dir, PNPM_LOCK))) return 'pnpm'

  if (existsSync(path.resolve(dir, YARN_LOCK))) {
    const content = readFileSync(path.resolve(dir, YARN_LOCK), 'utf-8')
    return content.includes('yarn lockfile v1') ? 'yarn1' : 'yarn'
  }

  if (
    existsSync(path.resolve(dir, BUN_LOCK)) ||
    existsSync(path.resolve(dir, BUN_TEXT_LOCK))
  )
    return 'bun'

  if (existsSync(path.resolve(dir, NPM_LOCK))) return 'npm'

  return null
}

/**
 * Get the type of lock file.
 *
 * @param cwd Current working directory
 * @param deep Whether to search in parent directories
 * @returns The type of lock file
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
 * @param cwd Current working directory
 * @param deep Whether to search in parent directories
 * @returns The type of package manager
 */
export const getPackageManager = (
  cwd = process.cwd(),
  deep = true,
): PackageManager =>
  getPackageManagerSetting(cwd, deep) ||
  getTypeofLockFile(cwd, deep) ||
  (isPackageManagerInstalled('pnpm')
    ? 'pnpm'
    : isPackageManagerInstalled('yarn1')
      ? 'yarn1'
      : isPackageManagerInstalled('yarn')
        ? 'yarn'
        : isPackageManagerInstalled('bun')
          ? 'bun'
          : 'npm')

/**
 * Get the arguments of the update command.
 *
 * @param packageManager Package manager
 * @returns The arguments of the update command
 */
export const getUpdateArgs = (packageManager: PackageManager): string[] => {
  switch (packageManager) {
    case 'pnpm': {
      return ['update']
    }
    case 'yarn1': {
      return ['upgrade']
    }
    case 'yarn': {
      return ['up']
    }
    case 'bun': {
      return ['update']
    }
    default: {
      return ['update']
    }
  }
}
