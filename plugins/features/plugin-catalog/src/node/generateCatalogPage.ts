import {
  ensureEndingSlash,
  ensureLeadingSlash,
  isRegExp,
} from '@vuepress/helper'
import type { App } from 'vuepress/core'
import { createPage } from 'vuepress/core'
import type { PageFrontmatter } from 'vuepress/shared'

import { getTitleFromFilename } from './getTitleFromFilename.js'
import { logger } from './logger.js'
import type { CatalogPluginOptions } from './options.js'

export const generateCatalogPage = async (
  app: App,
  {
    component = 'Catalog',
    exclude = [],
    frontmatter = (): PageFrontmatter => ({}),
    level = 3,
    index = false,
  }: CatalogPluginOptions,
): Promise<void> => {
  const {
    env: { isDebug },
    pages,
  } = app

  const pathToBeGenerated = new Set<string>()
  const existingPaths = new Set(pages.map(({ path }) => path))
  // A string pattern is an exact catalog page path, while a regular expression
  // can match any part of it.
  const excludedPaths = new Set(
    exclude
      .filter((pattern): pattern is string => !isRegExp(pattern))
      .map((pattern) => ensureLeadingSlash(ensureEndingSlash(pattern))),
  )
  // Drop the `g` and `y` flags, otherwise `test` is stateful and the result
  // depends on how many times the pattern has been tested before.
  const excludedRegExps = exclude
    .filter((pattern): pattern is RegExp => isRegExp(pattern))
    .map(
      (pattern) =>
        new RegExp(pattern.source, pattern.flags.replaceAll(/[gy]/gu, '')),
    )

  const isExcluded = (catalogPath: string): boolean =>
    excludedPaths.has(catalogPath) ||
    excludedRegExps.some((pattern) => pattern.test(catalogPath))

  const content = `\
<${component}${[1, 2].includes(level) ? ` :level="${level}"` : ''}${
    index ? ' index' : ''
  }/>
`

  pages.forEach(({ path: pagePath, pathLocale }) => {
    let catalogPath = pagePath

    // not 404 page
    if (pagePath !== '/404.html') {
      while (catalogPath !== pathLocale) {
        catalogPath = catalogPath.replace(/\/(?:[^/]+\/?)$/u, '/')

        if (
          // not discovered yet
          !pathToBeGenerated.has(catalogPath) &&
          // not being excluded
          !isExcluded(catalogPath) &&
          // path not found
          !existingPaths.has(catalogPath)
        ) {
          if (isDebug) logger.info(`Generating catalog ${catalogPath}`)

          pathToBeGenerated.add(catalogPath)
        }
      }
    }
  })

  await Promise.all(
    Array.from(pathToBeGenerated, (path) => decodeURI(path)).map(
      async (path) => {
        const basename =
          /\/(?<basename>[^/]+)\/?$/u.exec(path)?.groups!.basename ?? ''
        const title = getTitleFromFilename(basename)

        return createPage(app, {
          frontmatter: {
            title,
            ...frontmatter(path, app),
          },
          content,
          path,
        })
      },
    ),
  ).then((catalogPages) => {
    app.pages.push(...catalogPages)
  })
}
