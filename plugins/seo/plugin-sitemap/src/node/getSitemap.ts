import { SitemapStream, streamToPromise } from 'sitemap'
import type { App } from 'vuepress/core'
import { removeLeadingSlash } from 'vuepress/shared'

import type { SitemapPluginOptions } from '../typings/index.js'
import { getSitemapInfos } from './getInfo.js'

export const getSitemapFilename = (options: SitemapPluginOptions): string =>
  options.sitemapFilename
    ? removeLeadingSlash(options.sitemapFilename)
    : 'sitemap.xml'

export const getSiteMap = async (
  app: App,
  options: SitemapPluginOptions,
  hostname: string,
  reportedLocales: string[] = [],
): Promise<[path: string, content: string]> => {
  const { extraUrls = [], xmlNameSpace: xmlns } = options
  const sitemapFilename = getSitemapFilename(options)
  const sitemapXSLFilename = options.sitemapXSLFilename
    ? removeLeadingSlash(options.sitemapXSLFilename)
    : 'sitemap.xsl'

  const {
    options: { base },
  } = app

  const sitemapInfos = getSitemapInfos(app, options, reportedLocales)

  const sitemapStream = new SitemapStream({
    hostname,
    ...(xmlns ? { xmlns } : {}),
  })

  sitemapInfos.forEach(([path, info]) => {
    sitemapStream.write({
      url: `${base}${removeLeadingSlash(path)}`,
      ...info,
    })
  })

  extraUrls.forEach((item) => {
    sitemapStream.write({ url: `${base}${removeLeadingSlash(item)}` })
  })

  sitemapStream.end()

  return streamToPromise(sitemapStream).then((data) => [
    sitemapFilename,
    data.toString().replace(
      '<?xml version="1.0" encoding="UTF-8"?>',
      `\
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${base}${sitemapXSLFilename}"?>
`,
    ),
  ])
}
