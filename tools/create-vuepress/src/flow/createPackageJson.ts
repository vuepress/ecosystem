/* oxlint-disable no-console */
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'

import { input } from '@inquirer/prompts'

import type { CreateLocaleOptions } from '../i18n/index.js'
import type { PackageManager } from '../utils/index.js'
import { devDependencies } from '../utils/index.js'

const PACKAGE_NAME_REG =
  /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/u

const VERSION_REG = /^[0-9]+\.[0-9]+\.(?:[0-9]+|[0-9]+-[a-z]+\.[0-9])$/u

interface CreatePackageJsonOptions {
  targetDir: string
  packageManager: PackageManager
  locale: CreateLocaleOptions
  preset: 'blog' | 'docs'
  bundler: 'vite' | 'webpack'
}

// Pin the package manager version when Corepack is not available,
// so workflows relying on the `packageManager` field keep working.
const pinPackageManager = (
  packageManager: PackageManager,
  targetDir: string,
  packageJsonPath: string,
  packageContent: Record<string, unknown>,
): boolean => {
  try {
    const content: Record<string, unknown> = {
      ...packageContent,
      packageManager: `${packageManager}@${execSync(
        `${packageManager} --version`,
        { cwd: targetDir, encoding: 'utf-8' },
      ).trim()}`,
    }

    writeFileSync(
      packageJsonPath,
      `${JSON.stringify(content, null, 2)}\n`,
      'utf-8',
    )

    return true
  } catch {
    return false
  }
}

/** Generate package.json */
export const createPackageJson = async ({
  targetDir,
  packageManager,
  locale,
  preset,
  bundler,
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

  const packageContent = {
    name,
    description,
    version,
    license,
    type: 'module',
    scripts: {
      'docs:build': `vuepress build docs`,
      'docs:clean-dev': `vuepress dev docs --clean-cache`,
      'docs:dev': `vuepress dev docs`,
      'docs:update-package': `${
        packageManager === 'npm' ? 'npx' : `${packageManager} dlx`
      } vp-update`,
    },
    devDependencies: {
      [`@vuepress/bundler-${bundler}`]: devDependencies.vuepress,
      '@vuepress/theme-classic': devDependencies['@vuepress/theme-classic'],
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

  writeFileSync(
    packageJsonPath,
    `${JSON.stringify(packageContent, null, 2)}\n`,
    'utf-8',
  )

  // npm is bundled with Node.js, so do not replace it
  if (packageManager !== 'npm') {
    try {
      execSync(`corepack use ${packageManager}@latest`, {
        cwd: targetDir,
        stdio: 'ignore',
      })
    } catch {
      // Corepack is no longer bundled with Node.js 25+, so write the pin ourselves
      if (
        pinPackageManager(
          packageManager,
          targetDir,
          packageJsonPath,
          packageContent,
        )
      )
        console.warn(locale.hint.corepack(packageManager))
    }
  }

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
