/* oxlint-disable no-console */
import semver from 'semver'

import {
  COMMON_PEERS,
  DEPRECATED_PACKAGES,
  OFFICIAL_PACKAGES,
  OFFICIAL_PLUGINS_AND_THEMES_REGEXP,
  REMOVED_PACKAGES,
  THIRD_PARTY_PLUGINS,
  THIRD_PARTY_THEMES,
  VUE_RELATED_PACKAGES,
} from '../config/index.js'
import { getVersion } from './getVersion.js'
import type { PackageManager } from './packageManager.js'

/**
 * Check whether a dependency specifier is a registry SemVer range
 *
 * Protocol specifiers (`workspace:`, `catalog:`, `file:`, `link:`, `portal:`,
 * `patch:`, `npm:`, git URLs, ...) and non-SemVer ranges (dist-tags, local
 * paths) are resolved outside of the registry version range, so they must stay
 * untouched.
 *
 * 判断依赖说明符是否为 registry 的 SemVer 范围。协议说明符（`workspace:`、`catalog:`、
 * `file:`、`link:`、`portal:`、`patch:`、`npm:`、git URL 等）和非 SemVer 范围
 * （dist-tag、本地路径）由 registry 版本范围之外的方式解析，因此必须保持原样。
 *
 * @param specifier - The dependency specifier / 依赖说明符
 * @returns Whether the specifier is a SemVer range / 是否为 SemVer 范围
 */
const isSemVerRange = (specifier: unknown): specifier is string => {
  if (typeof specifier !== 'string') return false

  const range = specifier.trim()

  return (
    range !== '' &&
    !/^[a-z][a-z0-9+.-]*:/iu.test(range) &&
    semver.validRange(range) != null
  )
}

/**
 * Read the range prefix of a specifier to preserve
 *
 * @param range - The current SemVer range / 当前 SemVer 范围
 * @returns The `^` or `~` prefix, or an empty string / `^` 或 `~` 前缀，无则为空串
 */
const getRangePrefix = (range: string): string => {
  const trimmed = range.trim()

  if (trimmed.startsWith('^')) return '^'
  if (trimmed.startsWith('~')) return '~'

  return ''
}

export const updatePackages = async (
  packageManager: PackageManager,
  dependencies: Record<string, string>,
  cwd = process.cwd(),
): Promise<void> => {
  await Promise.all(
    Object.keys(dependencies).map(async (dependency) => {
      const currentRange = dependencies[dependency]

      // Leave dependency protocols and non-SemVer specifiers untouched instead
      // of overwriting them with a registry version.
      if (!isSemVerRange(currentRange)) return

      if (REMOVED_PACKAGES.includes(dependency)) {
        console.error(
          `Removing "${dependency}" from your dependencies, as it's no longer maintained.`,
        )
        // oxlint-disable-next-line typescript/no-dynamic-delete
        delete dependencies[dependency]

        return
      }

      if (DEPRECATED_PACKAGES.includes(dependency)) {
        console.error(
          `"${dependency}" is deprecated, please remove it from your dependencies and import from "${dependency.slice(
            1,
          )}" instead.`,
        )

        // Deprecated packages are kept on the exact version of `vuepress`
        // core's pinned subpath packages to avoid floating extra copies.
        dependencies[dependency] = await getVersion(
          packageManager,
          dependency,
          'next',
          cwd,
        )

        return
      }

      // Official packages track the `next` tag and are pinned exactly: they are
      // released in coordinated batches, and a range could float to a version
      // the project is not tested against. `next` resolves to the newer of
      // `next` and `latest`, so a stable release is never downgraded.
      if (
        OFFICIAL_PACKAGES.includes(dependency) ||
        OFFICIAL_PLUGINS_AND_THEMES_REGEXP.test(dependency)
      ) {
        dependencies[dependency] = await getVersion(
          packageManager,
          dependency,
          'next',
          cwd,
        )

        return
      }

      if (
        VUE_RELATED_PACKAGES.includes(dependency) ||
        COMMON_PEERS.includes(dependency)
      ) {
        dependencies[dependency] = `^${await getVersion(
          packageManager,
          dependency,
          'latest',
          cwd,
        )}`

        return
      }

      if (
        THIRD_PARTY_PLUGINS.test(dependency) ||
        THIRD_PARTY_THEMES.test(dependency)
      ) {
        // Stable ranges follow the `latest` tag (falling back to `next` when
        // `latest` is not published), while only ranges that already opt into a
        // prerelease follow `next`. This prevents an experimental prerelease
        // major from replacing the stable release for existing users.
        const tracksPrerelease =
          (semver.minVersion(currentRange)?.prerelease.length ?? 0) > 0
        const version = await getVersion(
          packageManager,
          dependency,
          tracksPrerelease ? 'next' : 'latest',
          cwd,
        )

        dependencies[dependency] = `${getRangePrefix(currentRange)}${version}`
      }
    }),
  )
}
