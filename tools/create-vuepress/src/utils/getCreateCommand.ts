import type { PackageManager } from './getPackageManager.js'

/**
 * Get the command that creates a VuePress project
 *
 * Npm resolves the scaffold through `init` with the `latest` tag, while pnpm
 * and yarn resolve it through `create`.
 *
 * 获取创建 VuePress 项目的命令
 *
 * Npm 通过带 `latest` 标签的 `init` 解析脚手架，pnpm 与 yarn 则通过 `create` 解析。
 *
 * @param packageManager - Package manager in use / 使用的包管理器
 * @param targetDir - Target directory / 目标目录
 * @returns Command that creates the project / 创建项目的命令
 */
export const getCreateCommand = (
  packageManager: PackageManager,
  targetDir: string,
): string =>
  packageManager === 'npm'
    ? `npm init vuepress@latest ${targetDir}`
    : `${packageManager} create vuepress ${targetDir}`
