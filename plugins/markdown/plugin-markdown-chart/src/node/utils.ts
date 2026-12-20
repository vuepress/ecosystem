import { createRequire } from 'node:module'
import path from 'node:path'

import { Logger, isModuleAvailable } from '@vuepress/helper'

export const PLUGIN_NAME = '@vuepress/plugin-markdown-chart'

export const logger = new Logger(PLUGIN_NAME)

export const isInstalled = (pkg: string, hint = true): boolean => {
  const status = isModuleAvailable(pkg, import.meta)

  if (hint && !status)
    logger.error(`Package ${pkg} is not installed, please install it manually!`)

  return status
}

export const createIsInstalled = (
  sourceDir: string,
): ((pkg: string) => boolean) => {
  const require = createRequire(path.resolve(sourceDir, 'package.json'))

  return (pkg) => {
    try {
      require.resolve(pkg)

      return true
    } catch {
      return false
    }
  }
}
