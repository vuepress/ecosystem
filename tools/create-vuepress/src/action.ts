#!/usr/bin/env node
/* oxlint-disable no-console */
import { execSync, spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { confirm, select } from '@inquirer/prompts'
import { getSpawnCommand } from '@vuepress/helper/packageManager'
import type { Command } from 'commander'

import {
  CLASSIC_THEME,
  DEFAULT_THEME,
  KNOWN_THEME_COMMANDS,
} from './config/index.js'
import type { OfficialTheme } from './config/index.js'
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
 * Both presets use the default theme, and both accept the classic theme through
 * `--theme classic`.
 *
 * 解析生成项目使用的主题包
 *
 * 两个预设都使用默认主题，也可通过 `--theme classic` 使用 classic 主题。
 *
 * @param theme - Theme requested by the user / 用户指定的主题
 * @returns Name of the theme package / 主题包名称
 */
export const getThemePackageName = (theme: string | undefined): OfficialTheme =>
  theme && normalizeThemeName(theme) === CLASSIC_THEME
    ? CLASSIC_THEME
    : DEFAULT_THEME

/**
 * Resolved theme of the generated project
 *
 * 生成项目的主题解析结果
 */
export interface ThemeSelection {
  /** Theme package to generate for / 生成使用的主题包 */
  packageName: OfficialTheme
  /**
   * Warning to print when the requested theme is replaced
   *
   * 用户指定的主题被替换时输出的告警
   */
  warning?: string
}

/**
 * Resolve the theme to generate for, and warn when the request is replaced
 *
 * A theme that the scaffold cannot generate for falls back to the default
 * theme, and the warning message tells which theme is used instead.
 *
 * 解析生成使用的主题，并在主题被替换时给出告警
 *
 * 脚手架无法生成的主题都会回退到默认主题，告警文案会说明实际使用的主题。
 *
 * @param theme - Theme requested by the user / 用户指定的主题
 * @param locale - Locale options / 多语言文案
 * @returns The resolved theme / 主题解析结果
 */
export const resolveTheme = (
  theme: string | undefined,
  locale: CreateLocaleOptions,
): ThemeSelection => {
  const packageName = getThemePackageName(theme)
  const requestedTheme = theme ? normalizeThemeName(theme) : undefined

  if (!requestedTheme || requestedTheme === packageName) return { packageName }

  return {
    packageName,
    warning: locale.error.unsupportedTheme(packageName),
  }
}

// Delegate to the scaffold command shipped by the theme package
const runThemeCommand = (
  packageManager: PackageManager,
  themeCommand: string,
  targetDir: string,
): void => {
  const { args, command, shell } = getSpawnCommand(
    packageManager,
    getThemeCommandArgs(packageManager, themeCommand, targetDir),
  )

  const { status, error } = spawnSync(command, args, {
    stdio: 'inherit',
    shell,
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

/**
 * Start the dev server of the generated project and wait for it to exit
 *
 * Ctrl+C (SIGINT) and termination (SIGTERM) are treated as a normal stop of the
 * dev server instead of a failed command.
 *
 * 启动生成项目的开发服务器并等待其退出
 *
 * Ctrl+C（SIGINT）与终止信号（SIGTERM）会视为开发服务器的正常停止，而不是命令失败。
 *
 * @param packageManager - Package manager used by the generated project /
 *   生成项目使用的包管理器
 * @param targetDirPath - Resolved directory of the generated project /
 *   生成项目的解析后目录
 * @returns Promise resolved when the dev server stops normally / 开发服务器正常停止时完成的
 *   Promise
 */
export const startDevServer = async (
  packageManager: PackageManager,
  targetDirPath: string,
): Promise<void> => {
  const { args, command, shell } = getSpawnCommand(packageManager, [
    'run',
    'docs:dev',
  ])

  await new Promise<void>((resolve, reject) => {
    const childProcess = spawn(command, args, {
      cwd: targetDirPath,
      // inherit stdin as well so that interactive dev server shortcuts work
      stdio: 'inherit',
      shell,
      env: { ...process.env },
    })

    childProcess.on('error', (error) => {
      reject(error)
    })

    childProcess.on('close', (code, signal) => {
      // 'close' event fires after stdio streams are closed.
      // Ctrl+C may be reported as exit code 130 by a shell.
      if (
        code === 0 ||
        code === 130 ||
        signal === 'SIGINT' ||
        signal === 'SIGTERM'
      ) {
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

  // check if the user is a noob and warn him
  if (!targetDir || (targetDir.startsWith('[') && targetDir.endsWith(']')))
    this.error(locale.error.dirMissing(packageManager))

  // delegate to the scaffold command shipped by the requested theme
  const themeCommand = theme
    ? KNOWN_THEME_COMMANDS[normalizeThemeName(theme)]
    : undefined

  if (themeCommand) {
    runThemeCommand(packageManager, themeCommand, targetDir)

    return
  }

  const targetDirPath = path.resolve(process.cwd(), targetDir)

  // check if the user is trying to cover his files
  if (existsSync(targetDirPath)) {
    if (!statSync(targetDirPath).isDirectory())
      this.error(locale.error.dirNotDirectory(targetDir))

    if (readdirSync(targetDirPath).length > 0)
      this.error(locale.error.dirNotEmpty(targetDir))
  }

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
  const { packageName: themePackageName, warning: themeWarning } = resolveTheme(
    theme,
    locale,
  )

  if (themeWarning) console.warn(themeWarning)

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

    await startDevServer(packageManager, targetDirPath)
  } else {
    console.log(locale.hint.devServer(packageManager))
  }
}
