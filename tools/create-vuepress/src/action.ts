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

const DEFAULT_THEME = '@vuepress/theme-default'
const CLASSIC_THEME = '@vuepress/theme-classic'

const bundlers: Bundler[] = ['vite', 'webpack']
const presets: Preset[] = ['blog', 'docs']

/**
 * Get the arguments delegating the scaffold to the theme package
 *
 * `yarn create <name>` is resolved to `yarn dlx create-<name>`, so the
 * `create-` prefix has to be added back when `yarn dlx` is used directly.
 *
 * 获取将脚手架委派给主题包的参数
 *
 * `yarn create <name>` 会被解析为 `yarn dlx create-<name>`，因此直接使用 `yarn dlx` 时需要补回
 * `create-` 前缀。
 *
 * @param packageManager - Package manager to delegate with / 用于委派的包管理器
 * @param themeCommand - Scaffold package of the theme / 主题的脚手架包
 * @param targetDir - Target directory / 目标目录
 * @param yarnClassic - Whether the Yarn in use is Yarn Classic / 当前 Yarn 是否为
 *   Yarn Classic
 * @param platform - Current platform / 当前平台
 * @returns Arguments passed to the package manager / 传给包管理器的参数
 */
export const getThemeCommandArgs = (
  packageManager: PackageManager,
  themeCommand: string,
  targetDir: string,
  yarnClassic: boolean = packageManager === 'yarn' && checkYarnClassic(),
  platform: NodeJS.Platform = process.platform,
): string[] => [
  ...(packageManager === 'yarn' && !yarnClassic
    ? // `yarn create` no longer works in Yarn Berry, and `yarn dlx` needs the scaffold package name
      ['dlx', `create-${themeCommand}`]
    : ['create', themeCommand]),
  // Windows needs `shell: true` to find the `pnpm`/`yarn` scripts,
  // and the directory has to be quoted for the shell
  platform === 'win32' ? `"${targetDir}"` : targetDir,
]

/**
 * Resolve the theme package used by the generated project
 *
 * The blog template renders its own layouts on top of the classic theme, so the
 * blog preset always uses the classic theme. The docs preset defaults to the
 * default theme and accepts the classic theme through `--theme classic`.
 *
 * 解析生成项目使用的主题包
 *
 * Blog 模板在 classic 主题之上渲染自定义布局，因此 blog 预设始终使用 classic 主题。docs 预设默认使用默认主题，并可通过
 * `--theme classic` 使用 classic 主题。
 *
 * @param theme - Theme requested by the user / 用户指定的主题
 * @param preset - Preset of the generated project / 生成项目的预设
 * @returns Name of the theme package / 主题包名称
 */
export const getThemePackageName = (
  theme: string | undefined,
  preset: Preset,
): string => {
  if (preset === 'blog') return CLASSIC_THEME
  if (!theme) return DEFAULT_THEME

  return normalizeThemeName(theme) === CLASSIC_THEME
    ? CLASSIC_THEME
    : DEFAULT_THEME
}

// Official themes that the scaffold can generate for
const isOfficialThemeName = (themePackageName: string): boolean =>
  themePackageName === DEFAULT_THEME || themePackageName === CLASSIC_THEME

// Delegate to the scaffold command shipped by the theme package
const runThemeCommand = (
  packageManager: PackageManager,
  themeCommand: string,
  targetDir: string,
): void => {
  const { status, error } = spawnSync(
    packageManager,
    getThemeCommandArgs(packageManager, themeCommand, targetDir),
    { stdio: 'inherit', shell: process.platform === 'win32' },
  )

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
  { bundler, preset, theme }: CreateOptions,
): Promise<void> {
  // get language
  const { lang, locale } = await getLanguage()

  // check bundler
  if (bundler && !bundlers.includes(bundler)) this.error(locale.error.bundler)

  // check presets
  if (preset && !presets.includes(preset)) this.error(locale.error.preset)

  // get packageManager
  const packageManager = await getPackageManager(locale.question.packageManager)

  // delegate to the scaffold command shipped by the requested theme
  const themeCommand = theme
    ? KNOWN_THEME_COMMANDS[normalizeThemeName(theme)]
    : undefined

  if (themeCommand) {
    runThemeCommand(packageManager, themeCommand, targetDir)

    return
  }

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

  // resolve the theme of the generated project
  const themePackageName = getThemePackageName(theme, preset)

  const requestedTheme = theme ? normalizeThemeName(theme) : undefined

  if (requestedTheme && !isOfficialThemeName(requestedTheme))
    console.warn(locale.error.theme(themePackageName))

  /*
   * Generate template
   */

  await createPackageJson({
    targetDir,
    packageManager,
    locale,
    preset,
    bundler,
    theme: themePackageName,
  })
  await generateTemplate({
    targetDirPath,
    packageManager,
    lang,
    locale,
    preset,
    bundler,
    theme: themePackageName,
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
