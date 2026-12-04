import { execSync } from 'node:child_process'

import { select } from '@inquirer/prompts'

import type { Lang } from '../i18n/index.js'
import { checkYarnClassic } from './checkYarnClassic.js'
import type { PackageManager } from './getPackageManager.js'

const NPM_MIRROR_REGISTRY = 'https://registry.npmmirror.com/'

const getUserRegistry = (
  packageManager: PackageManager,
  isYarnModern: boolean,
  cwd?: string,
): string =>
  execSync(
    `${packageManager} config get ${
      isYarnModern ? 'npmRegistryServer' : 'registry'
    }`,
    { cwd, encoding: 'utf-8' },
  ).trim()

export const getRegistry = async (
  packageManager: PackageManager,
  lang: Lang,
  cwd?: string,
  yarnClassic: boolean = packageManager === 'yarn' && checkYarnClassic(cwd),
): Promise<string> => {
  const isYarnModern = packageManager === 'yarn' && !yarnClassic

  const userRegistry = getUserRegistry(packageManager, isYarnModern, cwd)

  if (lang === 'zh') {
    return select({
      message: '选择你想使用的源',
      choices: [
        {
          name: '国内镜像源',
          value: NPM_MIRROR_REGISTRY,
        },
        {
          name: '当前源',
          value: userRegistry,
        },
      ],
    })
  }

  return userRegistry
}
