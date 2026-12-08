import {
  entries,
  isLinkAbsolute,
  isLinkHttp,
  removeEndingSlash,
  removeLeadingSlash,
} from '@vuepress/helper'
import type { App } from 'vuepress/core'
import { fs, path } from 'vuepress/utils'

import { logger } from '../logger.js'
import { isPathInside } from '../utils/isPathInside.js'
import { getRedirectHTML } from './getRedirectHTML.js'

export const generateRedirectFiles = async (
  app: App,
  config: Record<string, string>,
  hostname = '',
): Promise<void> => {
  const resolvedHostname = hostname
    ? removeEndingSlash(isLinkHttp(hostname) ? hostname : `https://${hostname}`)
    : ''

  const { succeed } = logger.load('Generating redirect files')
  const destDir = app.dir.dest()

  await Promise.all(
    entries(config).map(async ([from, to]) => {
      const filePath = app.dir.dest(removeLeadingSlash(from))

      if (!isPathInside(filePath, destDir)) {
        logger.warn(
          `Skipped redirect from "${from}" to "${to}": the generated file path "${filePath}" is outside of the destination directory "${destDir}".`,
        )
        return
      }

      if (!fs.existsSync(filePath)) {
        const redirectUrl = isLinkAbsolute(to)
          ? `${resolvedHostname}${app.siteData.base}${removeLeadingSlash(to)}`
          : to

        await fs.ensureDir(path.dirname(filePath))
        await fs.writeFile(filePath, getRedirectHTML(redirectUrl))
      }
    }),
  )

  succeed()
}
