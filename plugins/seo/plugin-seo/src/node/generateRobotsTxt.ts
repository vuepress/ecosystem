import type { App } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { logger } from './utils/index.js'

const ROBOTS_TXT = 'robots.txt'

const isRobotsTxt = (filename: string): boolean =>
  filename.toLowerCase() === ROBOTS_TXT

/**
 * Resolve the `robots.txt` filename in the public directory
 *
 * The canonical filename is preferred, otherwise the filename is matched
 * case-insensitively, so that `Robots.txt` is handled as well.
 *
 * @param app - VuePress app / VuePress 应用
 * @returns The filename, or `null` when it does not exist / 文件名，不存在时为 `null`
 */
const resolvePublicRobotsTxt = async (app: App): Promise<string | null> => {
  const publicDir = app.dir.public()

  if (!(await fs.pathExists(publicDir))) return null

  const filenames = await fs.readdir(publicDir)

  return (
    filenames.find((filename) => filename === ROBOTS_TXT) ??
    filenames.find((filename) => isRobotsTxt(filename)) ??
    null
  )
}

/**
 * Remove every non-canonical `robots.txt` from the dest directory
 *
 * The bundler copies the public directory to the dest directory, while the dest
 * directory is not cleaned between builds, so stale case variants may exist.
 *
 * @param app - VuePress app / VuePress 应用
 */
const removeDestRobotsTxtVariants = async (app: App): Promise<void> => {
  const destDir = app.dir.dest()

  if (!(await fs.pathExists(destDir))) return

  const filenames = await fs.readdir(destDir)

  await Promise.all(
    filenames
      .filter((filename) => filename !== ROBOTS_TXT && isRobotsTxt(filename))
      .map((filename) => fs.remove(app.dir.dest(filename))),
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
    await removeDestRobotsTxtVariants(app)

    await fs.writeFile(
      app.dir.dest(ROBOTS_TXT),
      `${content ? `${content}\n` : ''}User-agent:*\nDisallow:\n`,
      { encoding: 'utf-8', flag: 'w' },
    )

    succeed()
  }
}
