import { spawnSync } from 'node:child_process'

import { select } from '@inquirer/prompts'

const checkPnpmInstalled = (): boolean => {
  try {
    return (
      spawnSync('pnpm --version', [], {
        stdio: 'ignore',
        shell: true,
      }).status === 0
    )
  } catch {
    return false
  }
}

const checkYarnInstalled = (): boolean => {
  try {
    return (
      spawnSync('yarn --version', [], {
        stdio: 'ignore',
        shell: true,
      }).status === 0
    )
  } catch {
    return false
  }
}

export type PackageManager = 'npm' | 'pnpm' | 'yarn'

// Probed on the first prompt and reused afterwards, so a single process only
// pays for the detection once.
let availablePackageManagers: PackageManager[] | undefined

const getAvailablePackageManagers = (): PackageManager[] => {
  if (availablePackageManagers) return availablePackageManagers

  // `npm` ships with Node.js, so it is always offered. It goes last because the
  // other package managers have to be installed explicitly.
  const packageManagers: PackageManager[] = ['npm']

  if (checkYarnInstalled()) packageManagers.unshift('yarn')
  if (checkPnpmInstalled()) packageManagers.unshift('pnpm')

  availablePackageManagers = packageManagers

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
