import { select } from '@inquirer/prompts'
import { isPackageManagerInstalled } from '@vuepress/helper/packageManager'
import type { PackageManager as HelperPackageManager } from '@vuepress/helper/packageManager'

/**
 * Package managers supported by the scaffold
 *
 * The VuePress helper also supports `bun`, but the generated project does not,
 * so it is excluded here.
 *
 * 脚手架支持的包管理器
 *
 * VuePress helper 还支持 `bun`，但生成的项目并不支持，因此这里将其排除。
 */
export type PackageManager = Exclude<HelperPackageManager, 'bun'>

const getAvailablePackageManagers = (): PackageManager[] => {
  // `npm` ships with Node.js, so it is always offered. It goes last because the
  // other package managers have to be installed explicitly.
  const packageManagers: PackageManager[] = ['npm']

  if (isPackageManagerInstalled('yarn')) packageManagers.unshift('yarn')
  if (isPackageManagerInstalled('pnpm')) packageManagers.unshift('pnpm')

  return packageManagers
}

export const getPackageManager = (message: string): Promise<PackageManager> =>
  select<PackageManager>({
    message,
    choices: getAvailablePackageManagers().map((pm) => ({
      name: pm,
      value: pm,
    })),
  })
