import {
  loadUserConfig,
  resolveAppConfig,
  resolveCliAppConfig,
  resolveUserConfigConventionalPath,
  resolveUserConfigPath,
  transformUserConfigToPlugin,
} from 'vuepress/cli'
import type { App } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { fs, logger, path } from 'vuepress/utils'

import { shouldRescrape } from './shouldRescrape.js'
import { getChangedFiles, getGitRelativePath } from './utils.js'

/**
 * Result status of the scraper config generation
 *
 * 爬虫配置生成的结果状态
 */
export type GenerateScrapeStatus = 'full' | 'incremental' | 'skip'

/**
 * Options to generate the only-URLs config of MeiliSearch
 *
 * 生成 MeiliSearch 的仅 URL 配置的选项
 */
export interface GenerateOnlyUrlOptions {
  /** The path to the VuePress config file / VuePress 配置文件的路径 */
  config?: string
  /** The path to the cache directory / 缓存目录的路径 */
  cache?: string
  /** The path to the temp directory / 临时目录的路径 */
  temp?: string
  /**
   * Whether to clean the cache before building
   *
   * 构建前是否清理缓存
   *
   * @default false
   */
  cleanCache?: boolean
  /**
   * Whether to clean the temp directory before building
   *
   * 构建前是否清理临时目录
   *
   * @default false
   */
  cleanTemp?: boolean
  /**
   * Whether to enable debug mode
   *
   * 是否启用调试模式
   *
   * @default false
   */
  debug?: boolean
  /** Force a full re-scrape when true / 为 true 时强制进行完整重新抓取 */
  fullScrape?: boolean
  /**
   * Number of commits to look back for changes
   *
   * 向前查找变更的提交数量
   *
   * @default 1
   */
  diffDepth?: number
  /**
   * A function to convert the changed files to markdown files
   *
   * 将变更文件转换为 Markdown 文件的函数
   *
   * @default (files) => files
   */
  convertDiffFilesToMarkdown?: (files: string[]) => string[]
}

interface ScraperConfig extends Record<string, unknown> {
  start_urls: string[]
  only_urls?: string[]
}

const generateOnlyUrls = (
  app: App,
  changedMarkdownFilesPathRelative: string[],
  scraperConfig: ScraperConfig,
): string[] => {
  const pagesMap = app.pages.reduce(
    (acc, { filePathRelative, path: pagePath }) => {
      if (!filePathRelative) return acc

      acc.set(filePathRelative, pagePath)

      return acc
    },
    new Map<string, string>(),
  )

  const siteDestLocation =
    new URL(scraperConfig.start_urls[0]).origin + app.options.base.slice(0, -1)

  return changedMarkdownFilesPathRelative
    .filter((markdownFilePathRelative) =>
      pagesMap.has(markdownFilePathRelative),
    )
    .map(
      (markdownFilePathRelative) =>
        siteDestLocation + pagesMap.get(markdownFilePathRelative)!,
    )
}

/**
 * Generate the scraper config of MeiliSearch
 *
 * The `only_urls` list is rebuilt from the changed markdown files, or removed
 * to trigger a full re-scrape. An incremental scrape is skipped when no
 * markdown file changed.
 *
 * 生成 MeiliSearch 的爬虫配置
 *
 * `only_urls` 列表会根据变更的 Markdown 文件重建，或被移除以触发完整重新抓取。当没有 Markdown 文件变更时会跳过增量抓取。
 *
 * @example
 *   import { generateScraperConfig } from '@vuepress/plugin-meilisearch/cli'
 *
 *   const status = await generateScraperConfig(
 *     'src',
 *     'meilisearch-config.json',
 *   )
 *
 * @param source - Source directory of the VuePress site / VuePress 站点的源目录
 * @param output - Path of the scraper config, `undefined` to use the default
 *   one / 爬虫配置的路径，`undefined` 表示使用默认路径
 * @param config - Path of the VuePress config file / VuePress 配置文件的路径
 * @param cache - Path of the cache directory / 缓存目录的路径
 * @param temp - Path of the temp directory / 临时目录的路径
 * @param cleanCache - Whether to clean the cache before building / 构建前是否清理缓存
 * @param cleanTemp - Whether to clean the temp directory before building /
 *   构建前是否清理临时目录
 * @param debug - Whether to enable debug mode / 是否启用调试模式
 * @param fullScrape - Force a full re-scrape when true / 为 true 时强制进行完整重新抓取
 * @param diffDepth - Number of commits to look back for changes / 向前查找变更的提交数量
 * @param convertDiffFilesToMarkdown - Function converting the changed files to
 *   markdown files / 将变更文件转换为 Markdown 文件的函数
 * @returns Status of the generation / 生成的状态
 */
// oxlint-disable-next-line max-statements
export const generateScraperConfig = async (
  source: string,
  output: string | undefined,
  {
    config,
    cache,
    temp,
    cleanCache,
    cleanTemp,
    debug,
    fullScrape,
    diffDepth = 1,
    convertDiffFilesToMarkdown = (files): string[] => files,
  }: GenerateOnlyUrlOptions = {},
): Promise<GenerateScrapeStatus> => {
  // ensure NODE_ENV is set
  process.env.NODE_ENV ??= 'production'

  // resolve the source directory before any filesystem or git operation,
  // because git reports absolute paths
  const sourceDir = path.resolve(source)

  const scraperPath = output
    ? path.resolve(output)
    : path.join(sourceDir, '.vuepress', 'meilisearch-config.json')

  if (!fs.existsSync(sourceDir))
    throw new Error(`Source directory ${sourceDir} does not exist!`)

  if (!fs.existsSync(scraperPath))
    throw new Error(`Scraper file not found at ${scraperPath}`)

  const scraperConfig = fs.readJSONSync(scraperPath, 'utf-8') as ScraperConfig

  // Full scrape: remove only_urls and exit early — no VuePress app needed
  // If fullScrape is explicitly set (true/false), use it; otherwise fall back to commit message
  if (fullScrape ?? shouldRescrape(sourceDir)) {
    logger.info('A full rescrape is needed, removing only_urls...')
    delete scraperConfig.only_urls
    fs.writeFileSync(scraperPath, JSON.stringify(scraperConfig, null, 2))
    return 'full'
  }

  // Check for changed markdown files — no VuePress app needed yet
  const sourceRelativePath = getGitRelativePath(sourceDir)
  const sourcePathPrefix = sourceRelativePath ? `${sourceRelativePath}/` : ''

  const changedMarkdownFilesPathRelative = convertDiffFilesToMarkdown(
    getChangedFiles(sourceDir, diffDepth),
  )
    .filter((line) => line.startsWith(sourcePathPrefix) && line.endsWith('.md'))
    .map((line) => line.slice(sourcePathPrefix.length))

  if (changedMarkdownFilesPathRelative.length === 0) {
    logger.info('No changed markdown files found, skipping scrape.')
    return 'skip'
  }

  // Now we know scraping is needed — create VuePress app
  // resolve app config from cli options
  const cliAppConfig = resolveCliAppConfig(sourceDir, {})

  // resolve user config file
  const userConfigPath = config
    ? resolveUserConfigPath(config)
    : resolveUserConfigConventionalPath(cliAppConfig.source)

  const { userConfig } = await loadUserConfig(userConfigPath)

  // resolve the final app config to use
  const appConfig = resolveAppConfig({
    defaultAppConfig: {
      cache,
      temp,
    },
    cliAppConfig,
    userConfig,
  })

  if (appConfig == null) return 'skip'

  // create vuepress app
  const app = createBuildApp(appConfig)

  // use user-config plugin
  app.use(transformUserConfigToPlugin(userConfig, cliAppConfig.source))

  // clean temp and cache
  if (cleanTemp) {
    logger.info('Cleaning temp...')
    await fs.remove(app.dir.temp())
  }

  if (cleanCache) {
    logger.info('Cleaning cache...')
    await fs.remove(app.dir.cache())
  }

  logger.info('Initializing VuePress and preparing data...')

  // initialize vuepress app to get pages
  await app.init()

  logger.info('Generating only_urls...')

  const onlyUrls = generateOnlyUrls(
    app,
    changedMarkdownFilesPathRelative,
    scraperConfig,
  )

  if (debug) {
    logger.info('Generated only_urls:')
    onlyUrls.forEach((url) => {
      logger.info(`- ${url}`)
    })
  }

  scraperConfig.only_urls = onlyUrls
  fs.writeFileSync(scraperPath, JSON.stringify(scraperConfig, null, 2))
  return 'incremental'
}
