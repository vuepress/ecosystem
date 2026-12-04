#!/usr/bin/env node
/* oxlint-disable no-console */
import { execSync, spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'

import { confirm, select } from '@inquirer/prompts'
import type { Command } from 'commander'

import { KNOWN_THEME_COMMANDS } from './config/index.js'
import { createPackageJson, generateTemplate } from './flow/index.js'
import { getLanguage } from './i18n/index.js'
import type { CreateLocaleOptions, Lang } from './i18n/index.js'
import {
  checkYarnClassic,
  ensureDirExistSync,
  getInstallCommand,
  getPackageManager,
  getRegistry,
  normalizeThemeName,
} from './utils/index.js'
import type { PackageManager } from './utils/index.js'

type Bundler = 'vite' | 'webpack'
type Preset = 'blog' | 'docs'

interface CreateOptions {
  bundler?: Bundler
  preset?: Preset
  theme?: string
}

const DEFAULT_THEME = '@vuepress/theme-classic'

const bundlers: Bundler[] = ['vite', 'webpack']
const presets: Preset[] = ['blog', 'docs']

// Delegate to the scaffold command shipped by the theme package
const runThemeCommand = (
  packageManager: PackageManager,
  themeCommand: string,
  targetDir: string,
): void => {
  // `yarn create` is removed in Yarn 2+, so use `yarn dlx` for Yarn Berry
  const subCommand =
    packageManager === 'yarn' && !checkYarnClassic() ? 'dlx' : 'create'

  // Windows needs `shell: true` to find the `pnpm`/`yarn` scripts,
  // and the directory has to be quoted for the shell
  const args = [
    subCommand,
    themeCommand,
    process.platform === 'win32' ? `"${targetDir}"` : targetDir,
  ]

  const { status, error } = spawnSync(packageManager, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  if (error) throw error

  // keep the exit code of the delegated command
  process.exitCode = status ?? 1
}

// Install deps in the target directory
const installDependencies = async (
  packageManager: PackageManager,
  lang: Lang,
  targetDirPath: string,
  locale: CreateLocaleOptions,
): Promise<void> => {
  const yarnClassic =
    packageManager === 'yarn' && checkYarnClassic(targetDirPath)
  const registry =
    packageManager === 'pnpm'
      ? ''
      : await getRegistry(packageManager, lang, targetDirPath, yarnClassic)

  console.log(locale.flow.install)
  console.warn(locale.hint.install)

  const { command, env: installEnv } = getInstallCommand(
    packageManager,
    registry,
    yarnClassic,
  )

  execSync(command, {
    cwd: targetDirPath,
    stdio: 'inherit',
    encoding: 'utf-8',
    env: { ...process.env, ...installEnv },
  })
}

export const mainAction = async function (
  this: Command,
  targetDir: string,
  { bundler, preset, theme = DEFAULT_THEME }: CreateOptions,
): Promise<void> {
  // get language
  const { lang, locale } = await getLanguage()

  // check bundler
  if (bundler && !bundlers.includes(bundler)) this.error(locale.error.bundler)

  // check presets
  if (preset && !presets.includes(preset)) this.error(locale.error.preset)

  // get packageManager
  const packageManager = await getPackageManager(locale.question.packageManager)

  // handle theme
  const themePackageName = normalizeThemeName(theme)
  const themeCommand = KNOWN_THEME_COMMANDS[themePackageName]

  if (themeCommand) {
    runThemeCommand(packageManager, themeCommand, targetDir)

    return
  }

  if (themePackageName !== DEFAULT_THEME) console.warn(locale.error.theme)

  // check if the user is a noob and warn him
  if (!targetDir || (targetDir.startsWith('[') && targetDir.endsWith(']')))
    this.error(locale.error.dirMissing(packageManager))

  const targetDirPath = path.resolve(process.cwd(), targetDir)

  // check if the user is trying to cover his files
  if (existsSync(targetDirPath) && readdirSync(targetDirPath).length > 0)
    this.error(locale.error.dirNotEmpty(targetDir))

  ensureDirExistSync(targetDirPath)

  // complete bundler
  // oxlint-disable-next-line no-param-reassign
  bundler ??= await select<Bundler>({
    message: locale.question.bundler,
    choices: bundlers.map((item) => ({
      name: item,
      value: item,
    })),
  })

  // complete preset
  // oxlint-disable-next-line no-param-reassign
  preset ??= await select<Preset>({
    message: locale.question.preset,
    choices: presets.map((item) => ({
      name: item,
      value: item,
    })),
  })

  /*
   * Generate template
   */

  await createPackageJson({
    targetDir,
    packageManager,
    locale,
    preset,
    bundler,
  })
  await generateTemplate({
    targetDirPath,
    packageManager,
    lang,
    locale,
    preset,
    bundler,
  })

  /*
   * Install deps
   */
  await installDependencies(packageManager, lang, targetDirPath, locale)

  console.log(locale.hint.finish)

  /*
   * Open dev server
   */
  if (
    await confirm({
      message: locale.question.devServer,
      default: true,
    })
  ) {
    console.log(locale.flow.devServer)

    // Wrap spawn in a Promise for async/await
    await new Promise<void>((resolve, reject) => {
      // When shell: true, pass the *entire* command string as the first argument.
      // The 'args' array is typically ignored or handled differently by the shell itself.
      const childProcess = spawn(`${packageManager} run docs:dev`, [], {
        cwd: targetDir,
        stdio: ['ignore', 'inherit', 'inherit'],
        shell: true,
        env: { ...process.env },
      })

      childProcess.on('error', (error) => {
        reject(error)
      })

      childProcess.on('close', (code, signal) => {
        // 'close' event fires after stdio streams are closed.
        if (code === 0) {
          // Success
          resolve()
        } else {
          reject(
            new Error(
              `Command failed with exit code ${code ?? 'unknown'} (signal: ${signal ?? 'none'}, code: ${code})`,
            ),
          )
        }
      })
    })
  } else {
    console.log(locale.hint.devServer(packageManager))
  }
}
