/* oxlint-disable no-console */
import { spawnSync } from 'node:child_process'
import process from 'node:process'

import { getPackageManagerBinary } from './packageManager.js'
import type { PackageManager } from './packageManager.js'

const NPM_MIRROR_REGISTRY = 'https://registry.npmmirror.com/'

/**
 * Run a package manager command with a fixed executable and argument list.
 *
 * A shell is only enabled on Windows, where the package managers are `.cmd`
 * shims. Untrusted values never reach the command line, as the executable is
 * resolved from the allowlisted package manager and the arguments are always
 * passed as an array.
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
): ReturnType<typeof spawnSync> =>
  spawnSync(getPackageManagerBinary(packageManager), args, {
    cwd,
    env,
    shell: process.platform === 'win32',
  })

export const getRegistry = (
  packageManager: PackageManager,
  cwd = process.cwd(),
): string => {
  // Yarn Classic is normalized to `yarn1` when it is detected, so `yarn` here
  // is always Yarn Berry, which reads the registry from `npmRegistryServer`.
  if (packageManager === 'yarn') {
    return runPackageManager(
      packageManager,
      ['config', 'get', 'npmRegistryServer'],
      cwd,
    )
      .stdout.toString()
      .trim()
      .replace(/\/?$/u, '/')
  }

  if (
    packageManager === 'bun' &&
    !runPackageManager(packageManager, ['--version'], cwd).status
  ) {
    console.warn(
      'bun does not support get registry at the time, using npm global registry instead',
    )
    return runPackageManager(
      'npm',
      ['config', 'get', 'registry'],
      cwd,
      process.env,
    )
      .stdout.toString()
      .trim()
      .replace(/\/?$/u, '/')
  }

  // 优先从环境变量读取 registry
  const envRegistry = process.env.npm_config_registry
  if (envRegistry) return envRegistry.replace(/\/?$/u, '/')

  return runPackageManager(packageManager, ['config', 'get', 'registry'], cwd)
    .stdout.toString()
    .trim()
    .replace(/\/?$/u, '/')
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
  }
}
