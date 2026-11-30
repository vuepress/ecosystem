#!/usr/bin/env node
import { removeEndingSlash, removeLeadingSlash } from '@vuepress/helper'
import { createCommand } from 'commander'
import {
  loadUserConfig,
  resolveAppConfig,
  resolveCliAppConfig,
  resolveUserConfigConventionalPath,
  resolveUserConfigPath,
  transformUserConfigToPlugin,
} from 'vuepress/cli'
import { createBuildApp } from 'vuepress/core'
import { fs, logger, path } from 'vuepress/utils'

import pkg from '../../package.json' with { type: 'json' }
import { getRedirectHTML } from '../node/generate/getRedirectHTML.js'
import { assertSafeOutputDir } from '../node/utils/assertSafeOutputDir.js'

interface RedirectCommandOptions {
  hostname: string
  config?: string
  cache?: string
  temp?: string
  cleanCache?: boolean
  cleanTemp?: boolean
  force?: boolean
}

/**
 * Replace the output directory with the generated one
 *
 * The previous directory is moved aside first, so the output is restored if the
 * swap fails and a failed run never leaves an emptied directory behind.
 *
 * 用生成的目录替换输出目录
 *
 * 先移走旧目录，因此交换失败时会恢复输出目录，失败的运行也不会留下被清空的目录。
 *
 * @param tempFolder - The directory holding the generated files / 存放生成文件的目录
 * @param outputFolder - The output directory to replace / 要替换的输出目录
 */
const replaceOutputFolder = async (
  tempFolder: string,
  outputFolder: string,
): Promise<void> => {
  if (!(await fs.pathExists(outputFolder))) {
    await fs.move(tempFolder, outputFolder)
    return
  }

  const backupFolder = `${outputFolder}.backup-${process.pid}-${Date.now()}`

  await fs.move(outputFolder, backupFolder)

  try {
    await fs.move(tempFolder, outputFolder)
  } catch (err) {
    await fs.move(backupFolder, outputFolder)
    throw err
  }

  await fs.remove(backupFolder)
}

const program = createCommand('vp-redirect')

program
  .summary('Generate redirect site')
  .description('Generate redirect site for current VuePress project')
  .option(
    '--hostname <hostname>',
    'Hostname to redirect to (E.g.: https://new.example.com/)',
    '/',
  )
  .option('-c, --config [config]', 'Set path to config file')
  .option('--cache [cache]', 'Set the directory of the cache files')
  .option('--temp [temp]', 'Set the directory of the temporary files')
  .option('--clean-cache', 'Clean the cache files before generation')
  .option('--clean-temp', 'Clean the temporary files before generation')
  .option('-f, --force', 'Overwrite a non-empty output directory')
  .argument('<source>', 'Source directory of VuePress project')
  .argument(
    '[output]',
    'Output folder (default: .vuepress/redirect relative to source folder)',
  )
  .action(
    async (
      sourceDir: string,
      output: string | undefined,
      commandOptions: RedirectCommandOptions,
    ) => {
      // ensure NODE_ENV is set
      process.env.NODE_ENV ??= 'production'

      if (!(await fs.exists(sourceDir)))
        program.error(`Source directory ${sourceDir} does not exist!`)

      // resolve app config from cli options
      const cliAppConfig = resolveCliAppConfig(sourceDir, {})

      // resolve user config file
      const userConfigPath = commandOptions.config
        ? resolveUserConfigPath(commandOptions.config)
        : resolveUserConfigConventionalPath(cliAppConfig.source)

      const { userConfig } = await loadUserConfig(userConfigPath)

      // resolve the final app config to use
      const appConfig = resolveAppConfig({
        defaultAppConfig: {
          cache: commandOptions.cache,
          temp: commandOptions.temp,
        },
        cliAppConfig,
        userConfig,
      })

      if (appConfig == null) return

      // create vuepress app
      const app = createBuildApp(appConfig)

      // use user-config plugin
      app.use(transformUserConfigToPlugin(userConfig, cliAppConfig.source))

      // resolve and validate the output directory before doing anything destructive
      const outputFolder = await assertSafeOutputDir({
        output,
        sourceDir: app.dir.source(),
        cwd: process.cwd(),
        configDir: userConfigPath ? path.dirname(userConfigPath) : undefined,
        force: commandOptions.force,
      }).catch((err: unknown) =>
        program.error(err instanceof Error ? err.message : String(err)),
      )

      // clean temp and cache
      if (commandOptions.cleanTemp === true) {
        logger.info('Cleaning temp...')
        await fs.remove(app.dir.temp())
      }
      if (commandOptions.cleanCache === true) {
        logger.info('Cleaning cache...')
        await fs.remove(app.dir.cache())
      }

      logger.info('Initializing VuePress and preparing data...')

      // initialize vuepress app to get pages
      await app.init()

      logger.info('Generating redirect pages...')

      // generate into a temporary folder next to the output folder, then swap it
      // into place, so a failed run never leaves a partially written output
      await fs.ensureDir(path.dirname(outputFolder))

      const tempOutputFolder = await fs.mkdtemp(
        path.join(
          path.dirname(outputFolder),
          `.${path.basename(outputFolder)}-`,
        ),
      )

      try {
        // redirect all pages
        await Promise.all(
          app.pages.map((page) => {
            const redirectUrl = `${removeEndingSlash(commandOptions.hostname)}${
              app.siteData.base
            }${removeLeadingSlash(page.path)}`
            const destLocation = path.join(
              tempOutputFolder,
              removeLeadingSlash(page.path.replace(/\/$/u, '/index.html')),
            )

            return fs
              .ensureDir(path.dirname(destLocation))
              .then(() =>
                fs.writeFile(destLocation, getRedirectHTML(redirectUrl)),
              )
          }),
        )

        await replaceOutputFolder(tempOutputFolder, outputFolder)
      } finally {
        await fs.remove(tempOutputFolder)
      }
    },
  )

program.version(pkg.version)
program.showHelpAfterError('add --help for additional information')

await program.parseAsync()
