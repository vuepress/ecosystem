/* oxlint-disable no-console */
import { spawnSync } from 'node:child_process'
import process from 'node:process'

import { getSpawnCommand } from './packageManager.js'
import type { PackageManager } from './packageManager.js'

// The registry only depends on the package manager and the working directory,
// so probing it once per run is enough.
const registryCache = new Map<string, string>()

const DEFAULT_REGISTRY = 'https://registry.npmjs.org/'

/**
 * Get the cache key of a registry probe.
 *
 * @param packageManager - Package manager
 * @param cwd - Current working directory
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
 * @param packageManager - Package manager
 * @param args - Arguments of the command
 * @param cwd - Current working directory
 * @param env - Environment variables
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
 * Normalize a registry and reject values that cannot be requested.
 *
 * Package managers may print `undefined` when no registry is configured, and a
 * missing binary produces no output at all. Both are not registries, so only
 * absolute `http` / `https` URLs are accepted.
 *
 * @param registry - The registry to normalize
 * @returns The normalized registry, or an empty string when it is invalid
 */
const normalizeRegistry = (registry: string): string => {
  const trimmed = registry.trim()

  if (!trimmed) return ''

  const normalized = trimmed.replace(/\/?$/u, '/')

  try {
    const { protocol } = new URL(normalized)

    return protocol === 'http:' || protocol === 'https:' ? normalized : ''
  } catch {
    return ''
  }
}

/**
 * Read the registry from the standard output of a command.
 *
 * `stdout` is `undefined` when the binary does not exist or cannot be run, and
 * an empty or invalid output is not a registry, so both return an empty
 * string.
 *
 * @param result - Result of the executed command
 * @returns The normalized registry
 */
const readRegistry = (result: ReturnType<typeof spawnSync>): string => {
  const registry = result.stdout?.toString() ?? ''

  return normalizeRegistry(registry)
}

/**
 * Probe the registry of a package manager.
 *
 * @param packageManager - Package manager
 * @param cwd - Current working directory
 * @returns The registry
 */
const probeRegistry = (packageManager: PackageManager, cwd: string): string => {
  // Yarn Classic is normalized to `yarn1` when it is detected, so `yarn` here
  // is always Yarn Berry, which reads the registry from `npmRegistryServer`.
  if (packageManager === 'yarn') {
    const registry = readRegistry(
      runPackageManager(
        packageManager,
        ['config', 'get', 'npmRegistryServer'],
        cwd,
      ),
    )

    if (registry) return registry
  }

  // Prefer the registry from the environment over probing a package manager.
  const envRegistry = normalizeRegistry(process.env.npm_config_registry ?? '')

  if (envRegistry) return envRegistry

  // Yarn Berry has no `registry` config key, so never probe it with the key
  // used by the other package managers.
  if (packageManager === 'yarn') return ''

  // Bun does not support reading the registry at the time, so it always falls
  // back to npm instead of probing bun itself.
  if (packageManager === 'bun') {
    console.warn(
      'bun does not support get registry at the time, using npm global registry instead',
    )

    return readRegistry(
      runPackageManager('npm', ['config', 'get', 'registry'], cwd, process.env),
    )
  }

  return readRegistry(
    runPackageManager(packageManager, ['config', 'get', 'registry'], cwd),
  )
}

/**
 * Get the registry of a package manager.
 *
 * The result is memoized for the run, so probing the registry for every
 * dependency does not spawn a package manager command each time. An empty or
 * invalid probe falls back to the official npm registry.
 *
 * @param packageManager - Package manager
 * @param cwd - Current working directory
 * @returns The registry
 */
export const getRegistry = (
  packageManager: PackageManager,
  cwd = process.cwd(),
): string => {
  const cacheKey = getCacheKey(packageManager, cwd)
  const cachedRegistry = registryCache.get(cacheKey)

  if (cachedRegistry != null) return cachedRegistry

  const registry = probeRegistry(packageManager, cwd) || DEFAULT_REGISTRY

  registryCache.set(cacheKey, registry)

  return registry
}
