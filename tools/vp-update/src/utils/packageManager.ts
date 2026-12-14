import type { DetectedPackageManager } from '@vuepress/helper/packageManager'

// The detected package manager of the helper also tells Yarn Classic and Yarn
// Berry apart, which is required to pick the right update command.
export type { DetectedPackageManager as PackageManager } from '@vuepress/helper/packageManager'

export {
  getPackageManager,
  getPackageManagerBinary,
  getPackageManagerSetting,
  getSpawnCommand,
  getTypeofLockFile,
  isPackageManagerInstalled,
} from '@vuepress/helper/packageManager'

/**
 * Get the arguments of the update command.
 *
 * @param packageManager - Package manager
 * @returns The arguments of the update command
 */
export const getUpdateArgs = (
  packageManager: DetectedPackageManager,
): string[] => {
  switch (packageManager) {
    case 'pnpm': {
      return ['update']
    }
    case 'yarn1': {
      return ['upgrade']
    }
    case 'yarn': {
      return ['up']
    }
    case 'bun': {
      return ['update']
    }
    default: {
      return ['update']
    }
  }
}
