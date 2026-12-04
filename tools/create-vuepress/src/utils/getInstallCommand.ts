import type { PackageManager } from './getPackageManager.js'

export interface InstallCommand {
  /** Command used to install dependencies / 用于安装依赖的命令 */
  command: string
  /** Environment variables for the command / 命令所需的环境变量 */
  env: NodeJS.ProcessEnv
}

/**
 * Get the command to install dependencies for a package manager
 *
 * Yarn Berry dropped the `--registry` option of `yarn install`, so the registry
 * has to be passed by `YARN_NPM_REGISTRY_SERVER`.
 *
 * 获取包管理器安装依赖的命令
 *
 * Yarn Berry 移除了 `yarn install` 的 `--registry` 选项，源地址需要通过
 * `YARN_NPM_REGISTRY_SERVER` 传入。
 *
 * @param packageManager - Package manager in use / 使用的包管理器
 * @param registry - Registry to download packages from, empty to use the
 *   default one / 下载依赖的源，为空时使用默认源
 * @param yarnClassic - Whether the `yarn` command is Yarn Classic / `yarn`
 *   命令是否为 Yarn Classic
 * @returns Command and its extra environment variables / 命令及其额外环境变量
 */
export const getInstallCommand = (
  packageManager: PackageManager,
  registry: string,
  yarnClassic = false,
): InstallCommand => {
  const env: NodeJS.ProcessEnv = {}

  if (!registry) return { command: `${packageManager} install`, env }

  if (packageManager === 'yarn' && !yarnClassic) {
    env.YARN_NPM_REGISTRY_SERVER = registry

    return { command: 'yarn install', env }
  }

  return { command: `${packageManager} install --registry ${registry}`, env }
}
