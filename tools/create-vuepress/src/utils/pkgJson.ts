import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Catalog } from './parseCatalog.js'
import { parseCatalog } from './parseCatalog.js'
import type { VersionResolveContext } from './resolveVersionSpecifier.js'
import { resolveVersionSpecifier } from './resolveVersionSpecifier.js'

interface PackageJson extends Record<string, unknown> {
  version: string
  devDependencies: Record<string, string>
}

const WORKSPACE_CONFIG_FILE = 'pnpm-workspace.yaml'

const packageJSONPath = fileURLToPath(
  import.meta.resolve('create-vuepress/package.json'),
)
const packageJSONDir = path.dirname(packageJSONPath)

const packageJSON = JSON.parse(
  readFileSync(packageJSONPath, 'utf-8'),
) as PackageJson

/**
 * Find the root of the workspace the CLI is installed in
 *
 * @param startDir - Directory to start from / 起始目录
 * @returns Root of the workspace, `undefined` when there is none / 工作区根目录，不存在时为
 *   `undefined`
 */
const getWorkspaceRoot = (startDir: string): string | undefined => {
  let dir = startDir

  while (true) {
    if (existsSync(path.join(dir, WORKSPACE_CONFIG_FILE))) return dir

    const parent = path.dirname(dir)
    // The filesystem root has no parent
    if (parent === dir) return undefined

    dir = parent
  }
}

/**
 * Read the `catalog` field of the `pnpm-workspace.yaml` of the workspace
 *
 * @param startDir - Directory to start from / 起始目录
 * @returns Version range of each catalog entry / 每个 catalog 条目的版本范围
 */
const readCatalog = (startDir: string): Catalog => {
  const workspaceRoot = getWorkspaceRoot(startDir)

  if (!workspaceRoot) return {}

  try {
    return parseCatalog(
      readFileSync(path.join(workspaceRoot, WORKSPACE_CONFIG_FILE), 'utf-8'),
    )
  } catch {
    return {}
  }
}

/**
 * Read the installed version of a dependency of the CLI
 *
 * Only the `node_modules` directory of the CLI is checked, so a version is
 * never picked up from the dependencies of another package.
 *
 * @param name - Name of the dependency / 依赖名称
 * @returns Installed version, `undefined` when it is not installed /
 *   已安装的版本，未安装时为 `undefined`
 */
const getInstalledVersion = (name: string): string | undefined => {
  const installedManifest = path.join(
    packageJSONDir,
    'node_modules',
    name,
    'package.json',
  )

  if (!existsSync(installedManifest)) return undefined

  try {
    const { version } = JSON.parse(
      readFileSync(installedManifest, 'utf-8'),
    ) as { version?: string }

    return version
  } catch {
    return undefined
  }
}

const versionContext: VersionResolveContext = {
  catalog: readCatalog(packageJSONDir),
  getPackageVersion: getInstalledVersion,
}

/**
 * Versions of the dependencies that the template needs
 *
 * The manifest of the CLI uses the pnpm-only `workspace:` and `catalog:`
 * protocols inside the monorepo, so they are resolved to real semver ranges
 * before the template writes them into the generated project.
 *
 * 模板所需依赖的版本
 *
 * CLI 的清单在 monorepo 中使用 pnpm 专有的 `workspace:` 和 `catalog:` 协议，
 * 因此在模板写入生成的项目之前，会把它们解析为真实的 semver 范围。
 */
export const devDependencies: Record<string, string> = Object.fromEntries(
  Object.entries(packageJSON.devDependencies).map(([name, specifier]) => [
    name,
    resolveVersionSpecifier(name, specifier, versionContext),
  ]),
)

export const { version } = packageJSON
