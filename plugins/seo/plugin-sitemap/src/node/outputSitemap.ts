import path from 'node:path'

import type { App } from 'vuepress/core'
import { colors, fs } from 'vuepress/utils'

import type { SitemapPluginOptions } from '../typings/index.js'
import { getSiteMap } from './getSitemap.js'
import { getSiteMapTemplate } from './getSitemapTemplate.js'
import { logger } from './logger.js'

export const outputSitemap = async (
  app: App,
  options: SitemapPluginOptions,
  hostname: string,
  reportedLocales: string[] = [],
): Promise<void> => {
  const {
    dir,
    options: { base },
  } = app

  const [sitemapPath, sitemapContent] = await getSiteMap(
    app,
    options,
    hostname,
    reportedLocales,
  )
  const [templatePath, templateContent] = getSiteMapTemplate(options)

  const sitemapDest = app.dir.dest(sitemapPath)
  const templateDest = app.dir.dest(templatePath)

  await Promise.all([
    fs.ensureDir(path.dirname(sitemapDest)),
    fs.ensureDir(path.dirname(templateDest)),
  ])

  await Promise.all([
    fs.writeFile(sitemapDest, sitemapContent),
    fs.writeFile(templateDest, templateContent),
  ])

  logger.succeed(`Generating sitemap to ${colors.cyan(sitemapPath)}`)

  const robotTxtPath = dir.dest('robots.txt')
  const sitemapDeclaration = `Sitemap: ${hostname}${base}${sitemapPath}`

  const { succeed } = logger.load(
    `Appending sitemap path to ${colors.cyan('robots.txt')}`,
  )
  if (await fs.exists(robotTxtPath)) {
    const robotsTxt = await fs.readFile(robotTxtPath, 'utf-8')
    const siteMapRegex = /^Sitemap: .*$/mu

    if (siteMapRegex.test(robotsTxt)) {
      await fs.writeFile(
        robotTxtPath,
        robotsTxt.replace(siteMapRegex, sitemapDeclaration),
        { encoding: 'utf-8', flag: 'w' },
      )
    } else {
      await fs.writeFile(robotTxtPath, `\n${sitemapDeclaration}\n`, {
        encoding: 'utf-8',
        flag: 'a',
      })
    }
  } else {
    await fs.writeFile(robotTxtPath, `${sitemapDeclaration}\n`, {
      encoding: 'utf-8',
      flag: 'w',
    })
  }

  succeed()
}
