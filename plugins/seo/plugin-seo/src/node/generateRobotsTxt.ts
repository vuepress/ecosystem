import type { App } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { logger } from './utils/index.js'

const ROBOTS_TXT = 'robots.txt'

/**
 * Resolve the `robots.txt` filename in the public directory
 *
 * The filename is matched case-insensitively, so that `Robots.txt` is handled
 * as well.
 *
 * @param app - VuePress app / VuePress 应用
 * @returns The filename, or `null` when it does not exist / 文件名，不存在时为 `null`
 */
const resolvePublicRobotsTxt = async (app: App): Promise<string | null> => {
  const publicDir = app.dir.public()

  if (!(await fs.pathExists(publicDir))) return null

  const filenames = await fs.readdir(publicDir)

  return (
    filenames.find((filename) => filename.toLowerCase() === ROBOTS_TXT) ?? null
  )
}

export const generateRobotsTxt = async (app: App): Promise<void> => {
  const { succeed, fail } = logger.load('Generating robots.txt')
  const publicFilename = await resolvePublicRobotsTxt(app)

  const content = publicFilename
    ? await fs.readFile(app.dir.public(publicFilename), 'utf-8')
    : ''

  if (content && !content.includes('User-agent')) {
    fail('robots.txt seems invalid!')
  } else {
    // The bundler has already copied the public directory to the dest
    // directory. Remove the case-variant copy (if any) before writing, so that
    // only one `robots.txt` is generated.
    if (publicFilename && publicFilename !== ROBOTS_TXT)
      await fs.remove(app.dir.dest(publicFilename))

    await fs.writeFile(
      app.dir.dest(ROBOTS_TXT),
      `${content ? `${content}\n` : ''}User-agent:*\nDisallow:\n`,
      { encoding: 'utf-8', flag: 'w' },
    )

    succeed()
  }
}
