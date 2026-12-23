/* oxlint-disable no-console */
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

export const updatePackages = async (
  packageManager: PackageManager,
  dependencies: Record<string, string>,
  cwd = process.cwd(),
): Promise<void> => {
  await Promise.all(
    Object.keys(dependencies).map(async (dependency) => {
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
        dependencies[dependency] = await getVersion(
          packageManager,
          dependency,
          'auto',
          cwd,
        )
      }
    }),
  )
}
