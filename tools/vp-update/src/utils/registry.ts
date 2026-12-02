/* oxlint-disable no-console */
import { spawnSync } from 'node:child_process'
import process from 'node:process'

import type { PackageManager } from './packageManager.js'

const NPM_MIRROR_REGISTRY = 'https://registry.npmmirror.com/'

export const getRegistry = (
  packageManager: PackageManager,
  cwd = process.cwd(),
): string => {
  if (
    packageManager === 'yarn' &&
    !spawnSync(`${packageManager} --version`, {
      shell: true,
      cwd,
    })
      .stdout.toString()
      .startsWith('1')
  ) {
    return spawnSync(`${packageManager} config get npmRegistryServer`, {
      shell: true,
      cwd,
    })
      .stdout.toString()
      .trim()
      .replace(/\/?$/u, '/')
  }

  if (
    packageManager === 'bun' &&
    !spawnSync(`${packageManager} --version`, {
      shell: true,
      cwd,
    }).status
  ) {
    console.warn(
      'bun does not support get registry at the time, using npm global registry instead',
    )
    return spawnSync(
      // TODO: wait for bun to support get registry config
      `npm config get registry`,
      { shell: true, env: process.env, cwd },
    )
      .stdout.toString()
      .trim()
      .replace(/\/?$/u, '/')
  }

  // 优先从环境变量读取 registry
  const envRegistry = process.env.npm_config_registry
  if (envRegistry) return envRegistry.replace(/\/?$/u, '/')

  return spawnSync(`${packageManager} config get registry`, {
    shell: true,
    cwd,
  })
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
      spawnSync(
        `${packageManager} config set npmRegistryServer  ${NPM_MIRROR_REGISTRY}`,
        { shell: true, cwd },
      )
    } else if (packageManager === 'bun') {
      spawnSync(`npm config set registry ${NPM_MIRROR_REGISTRY}`, {
        shell: true,
        cwd,
      })
    } else {
      spawnSync(
        `${packageManager} config set registry ${NPM_MIRROR_REGISTRY}`,
        { shell: true, cwd },
      )
    }
  }
}
