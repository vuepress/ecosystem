import type { App } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { logger } from './utils/index.js'

const ROBOTS_TXT = 'robots.txt'
const DEFAULT_RULES = 'User-agent:*\nDisallow:\n'

const USER_AGENT_REG_EXP = /^user-agent:/imu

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
 * Read the content that should be kept when generating `robots.txt`
 *
 * The dest directory already contains the `public/robots.txt` copied by the
 * bundler and any declaration appended by other plugins, so it is preferred
 * over the public directory. The public file is the fallback when the dest
 * directory has not been populated yet.
 *
 * @param app - VuePress app / VuePress 应用
 * @returns The existing content, or an empty string / 现有内容，不存在时为空字符串
 */
const resolveRobotsTxtContent = async (app: App): Promise<string> => {
  const destDir = app.dir.dest()

  // The filename is checked with `readdir` instead of `pathExists`, because the
  // filesystem may be case-insensitive and resolve a stale case variant.
  if (await fs.pathExists(destDir)) {
    const filenames = await fs.readdir(destDir)

    if (filenames.includes(ROBOTS_TXT))
      return fs.readFile(app.dir.dest(ROBOTS_TXT), 'utf-8')
  }

  const publicFilename = await resolvePublicRobotsTxt(app)

  return publicFilename
    ? fs.readFile(app.dir.public(publicFilename), 'utf-8')
    : ''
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
  const { succeed } = logger.load('Generating robots.txt')
  const content = (await resolveRobotsTxtContent(app)).trimEnd()

  // Keep the existing rules as-is, and only add the default group when the
  // file does not declare any user-agent rule yet.
  const nextContent = USER_AGENT_REG_EXP.test(content)
    ? `${content}\n`
    : `${content ? `${content}\n\n` : ''}${DEFAULT_RULES}`

  await removeDestRobotsTxtVariants(app)

  await fs.writeFile(app.dir.dest(ROBOTS_TXT), nextContent, {
    encoding: 'utf-8',
    flag: 'w',
  })

  succeed()
}
