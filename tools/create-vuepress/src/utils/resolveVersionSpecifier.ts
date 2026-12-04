import type { Catalog } from './parseCatalog.js'

export interface VersionResolveContext {
  /**
   * Version ranges declared in the `catalog` field of `pnpm-workspace.yaml` /
   * `pnpm-workspace.yaml` 的 `catalog` 字段中声明的版本范围
   */
  catalog: Catalog
  /** Read the installed version of a dependency / 读取依赖已安装的版本 */
  getPackageVersion: (name: string) => string | undefined
}

const WORKSPACE_PROTOCOL = 'workspace:'
const CATALOG_PROTOCOL = 'catalog:'

const resolveWorkspaceSpecifier = (
  range: string,
  installedVersion: string,
): string => {
  // `workspace:*` accepts any version of the workspace package
  if (range === '*' || range === '') return installedVersion

  // `workspace:^` and `workspace:~` use the installed version with the prefix
  if (range === '^' || range === '~') return `${range}${installedVersion}`

  // `workspace:<range>` already is a semver range
  return range
}

/**
 * Resolve a version specifier that uses a pnpm-only protocol
 *
 * The `workspace:` protocol links a dependency to a package of the workspace,
 * and the `catalog:` protocol reads its version range from the catalog of
 * `pnpm-workspace.yaml`. Other package managers do not understand either of
 * them, so they must be resolved to a real semver range before a dependency
 * table is written into a project outside the workspace.
 *
 * A specifier that cannot be resolved is returned unchanged, since guessing a
 * version is worse than keeping the original one.
 *
 * 解析使用 pnpm 专有协议的版本范围
 *
 * `workspace:` 协议把依赖指向工作区内的包，`catalog:` 协议从 `pnpm-workspace.yaml` 的 catalog
 * 中读取版本范围。其他包管理器无法识别这两个协议，因此在把依赖表写入 工作区之外的项目之前，必须将其解析为真实的 semver 范围。
 *
 * 无法解析的版本范围会原样返回，因为猜测版本比保留原值更糟糕。
 *
 * @param name - Name of the dependency / 依赖名称
 * @param specifier - Version specifier in the manifest / 清单中的版本范围
 * @param context - Catalog and installed versions of the workspace / 工作区的
 *   catalog 及已安装版本
 * @returns Resolved version specifier / 解析后的版本范围
 */
export const resolveVersionSpecifier = (
  name: string,
  specifier: string,
  { catalog, getPackageVersion }: VersionResolveContext,
): string => {
  if (specifier.startsWith(WORKSPACE_PROTOCOL)) {
    const installedVersion = getPackageVersion(name)

    return installedVersion
      ? resolveWorkspaceSpecifier(
          specifier.slice(WORKSPACE_PROTOCOL.length),
          installedVersion,
        )
      : specifier
  }

  if (specifier.startsWith(CATALOG_PROTOCOL)) {
    const catalogVersion = catalog[name]
    if (catalogVersion) return catalogVersion

    const installedVersion = getPackageVersion(name)

    return installedVersion ? `^${installedVersion}` : specifier
  }

  return specifier
}
