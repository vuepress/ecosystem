/* oxlint-disable no-console */
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

import { input } from '@inquirer/prompts'

import type { OfficialTheme } from '../config/index.js'
import type { CreateLocaleOptions } from '../i18n/index.js'
import type { PackageManager } from '../utils/index.js'
import { checkYarnClassic, devDependencies } from '../utils/index.js'

const PACKAGE_NAME_REG =
  /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/u

const VERSION_REG = /^[0-9]+\.[0-9]+\.(?:[0-9]+|[0-9]+-[a-z]+\.[0-9]+)$/u

interface CreatePackageJsonOptions {
  targetDir: string
  packageManager: PackageManager
  locale: CreateLocaleOptions
  preset: 'blog' | 'docs'
  bundler: 'vite' | 'webpack'
  theme: OfficialTheme
}

// Read the package manager version in use, so the generated project and its CI
// install dependencies with the same package manager
const getLocalVersion = (
  packageManager: PackageManager,
  targetDir: string,
): string => {
  try {
    return execSync(`${packageManager} --version`, {
      cwd: targetDir,
      encoding: 'utf-8',
    }).trim()
  } catch {
    return ''
  }
}

/** Generate package.json */
export const createPackageJson = async ({
  targetDir,
  packageManager,
  locale,
  preset,
  bundler,
  theme,
}: CreatePackageJsonOptions): Promise<void> => {
  const packageJsonPath = path.join(targetDir, 'package.json')

  console.info(locale.flow.createPackage)

  const name = await input({
    message: locale.question.name,
    default: 'my-vuepress-site',
    validate: (value: string): string | true =>
      PACKAGE_NAME_REG.test(value) ? true : locale.error.name,
  })

  const description = await input({
    message: locale.question.description,
    default: 'A VuePress project',
  })

  const version = await input({
    message: locale.question.version,
    default: '0.0.1',
    validate: (value: string): string | true =>
      VERSION_REG.test(value) ? true : locale.error.version,
  })

  const license = await input({
    message: locale.question.license,
    default: 'MIT',
  })

  // npm is bundled with Node.js, so do not replace it
  const localVersion =
    packageManager === 'npm' ? '' : getLocalVersion(packageManager, targetDir)

  const useNpx =
    packageManager === 'npm' ||
    (packageManager === 'yarn' &&
      (localVersion.startsWith('1.') ||
        (!localVersion && checkYarnClassic(targetDir))))

  const packageContent = {
    name,
    description,
    version,
    license,
    type: 'module',
    ...(localVersion
      ? { packageManager: `${packageManager}@${localVersion}` }
      : {}),
    scripts: {
      'docs:build': `vuepress build docs`,
      'docs:clean-dev': `vuepress dev docs --clean-cache`,
      'docs:dev': `vuepress dev docs`,
      'docs:update-package': `${
        useNpx ? 'npx' : `${packageManager} dlx`
      } vp-update`,
    },
    devDependencies: {
      [`@vuepress/bundler-${bundler}`]: devDependencies.vuepress,
      [theme]: devDependencies[theme],
      'sass-embedded': devDependencies['sass-embedded'],
      ...(bundler === 'webpack'
        ? { 'sass-loader': devDependencies['sass-loader'] }
        : {}),
      'vue': devDependencies.vue,
      'vuepress': devDependencies.vuepress,
      ...(preset === 'blog'
        ? {
            '@vuepress/plugin-blog': devDependencies['@vuepress/plugin-blog'],
          }
        : {}),
    },
  }

  // The `packageManager` field is written directly, because asking a package
  // manager to pin itself also installs the dependencies before the registry
  // and the workspace config are ready.
  writeFileSync(
    packageJsonPath,
    `${JSON.stringify(packageContent, null, 2)}\n`,
    'utf-8',
  )

  if (packageManager === 'pnpm' && bundler === 'webpack') {
    writeFileSync(
      path.join(targetDir, 'pnpm-workspace.yaml'),
      `\
allowBuilds:
  esbuild: true
`,
      'utf-8',
    )
  }
}
