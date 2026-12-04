/* oxlint-disable no-console */
import { spawnSync } from 'node:child_process'
import process from 'node:process'

import { getSpawnCommand } from './packageManager.js'
import type { PackageManager } from './packageManager.js'

const NPM_MIRROR_REGISTRY = 'https://registry.npmmirror.com/'

// The registry only depends on the package manager and the working directory,
// so probing it once per run is enough.
const registryCache = new Map<string, string>()

/**
 * Get the cache key of a registry probe.
 *
 * @param packageManager Package manager
 * @param cwd Current working directory
 * @returns The cache key
 */
const getCacheKey = (packageManager: PackageManager, cwd: string): string =>
  `${packageManager}:${cwd}`

/**
 * Run a package manager command with a fixed executable and argument list.
 *
 * The executable is resolved from the allowlisted package manager, and the
 * arguments are always constants, so untrusted values never reach the command
 * line. On Windows the whole command is passed to a shell, as required by the
 * `.cmd` shims.
 *
 * @param packageManager Package manager
 * @param args Arguments of the command
 * @param cwd Current working directory
 * @param env Environment variables
 * @returns The result of the executed command
 */
const runPackageManager = (
  packageManager: PackageManager,
  args: string[],
  cwd: string,
  env?: NodeJS.ProcessEnv,
): ReturnType<typeof spawnSync> => {
  const {
    args: spawnArgs,
    command,
    shell,
  } = getSpawnCommand(packageManager, args)

  return spawnSync(command, spawnArgs, { cwd, env, shell })
}

/**
 * Read the registry from the standard output of a command.
 *
 * `stdout` is `undefined` when the binary does not exist or cannot be run, and
 * an empty output is not a registry, so both return an empty string.
 *
 * @param result Result of the executed command
 * @returns The normalized registry
 */
const readRegistry = (result: ReturnType<typeof spawnSync>): string => {
  const registry = result.stdout?.toString().trim() ?? ''

  return registry ? registry.replace(/\/?$/u, '/') : ''
}

/**
 * Probe the registry of a package manager.
 *
 * @param packageManager Package manager
 * @param cwd Current working directory
 * @returns The registry
 */
const probeRegistry = (packageManager: PackageManager, cwd: string): string => {
  // Yarn Classic is normalized to `yarn1` when it is detected, so `yarn` here
  // is always Yarn Berry, which reads the registry from `npmRegistryServer`.
  if (packageManager === 'yarn') {
    return readRegistry(
      runPackageManager(
        packageManager,
        ['config', 'get', 'npmRegistryServer'],
        cwd,
      ),
    )
  }

  if (
    packageManager === 'bun' &&
    !runPackageManager(packageManager, ['--version'], cwd).status
  ) {
    console.warn(
      'bun does not support get registry at the time, using npm global registry instead',
    )
    return readRegistry(
      runPackageManager('npm', ['config', 'get', 'registry'], cwd, process.env),
    )
  }

  // 优先从环境变量读取 registry
  const envRegistry = process.env.npm_config_registry
  if (envRegistry) return envRegistry.replace(/\/?$/u, '/')

  return readRegistry(
    runPackageManager(packageManager, ['config', 'get', 'registry'], cwd),
  )
}

/**
 * Get the registry of a package manager.
 *
 * The result is memoized for the run, so probing the registry for every
 * dependency does not spawn a package manager command each time.
 *
 * @param packageManager Package manager
 * @param cwd Current working directory
 * @returns The registry
 */
export const getRegistry = (
  packageManager: PackageManager,
  cwd = process.cwd(),
): string => {
  const cacheKey = getCacheKey(packageManager, cwd)
  const cachedRegistry = registryCache.get(cacheKey)

  if (cachedRegistry != null) return cachedRegistry

  const registry = probeRegistry(packageManager, cwd)

  registryCache.set(cacheKey, registry)

  return registry
}

export const checkTaobaoRegistry = (
  packageManager: PackageManager,
  cwd = process.cwd(),
): void => {
  const userRegistry = getRegistry(packageManager, cwd)

  if (/https:\/\/registry\.npm\.taobao\.org\/?/u.test(userRegistry)) {
    console.error(
      'npm.taobao.org is no longer available, resetting it to npmmirror.com',
    )

    if (packageManager === 'yarn') {
      runPackageManager(
        packageManager,
        ['config', 'set', 'npmRegistryServer', NPM_MIRROR_REGISTRY],
        cwd,
      )
    } else if (packageManager === 'bun') {
      runPackageManager(
        'npm',
        ['config', 'set', 'registry', NPM_MIRROR_REGISTRY],
        cwd,
      )
    } else {
      runPackageManager(
        packageManager,
        ['config', 'set', 'registry', NPM_MIRROR_REGISTRY],
        cwd,
      )
    }

    // The probe is memoized, so the next call has to see the reset registry.
    registryCache.delete(getCacheKey(packageManager, cwd))
  }
}
