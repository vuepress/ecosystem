import { existsSync, statSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const LINK_TAG = /<link\b[^>]*>/gu
const META_TAG = /<meta\b[^>]*>/gu
const ATTRIBUTE = /(?<name>[\w:-]+)="(?<value>[^"]*)"/gu
const SITEMAP_LOCATION = /<loc>(?<loc>[^<]+)<\/loc>/gu

export interface DeploymentCheckOptions {
  /** The directory of the build / 构建产物所在的目录 */
  dist: string
  /** The base path the build is served at / 部署使用的基础路径 */
  base: string
  /** The origin serving the build, without the base path / 部署使用的源站，不含基础路径 */
  hostname: string
}

interface Context {
  dist: string
  base: string
  siteUrl: string
  doubledBase: string
}

const getAttributes = (tag: string): Record<string, string> => {
  const attributes: Record<string, string> = {}

  for (const { groups } of tag.matchAll(ATTRIBUTE))
    if (groups) attributes[groups.name] = groups.value

  return attributes
}

const walk = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })

  const files = await Promise.all(
    entries.map(async (entry) => {
      const file = path.join(dir, entry.name)

      return entry.isDirectory() ? walk(file) : [file]
    }),
  )

  return files.flat()
}

// resolve the URL path of a built file, where `dir/` is `dir/index.html`.
// The base path is not part of the build, the whole directory is served at the
// base instead, so `https://example.com/base/foo/` is `dist/foo/index.html`.
const toFile = (context: Context, urlPath: string): string => {
  const [pathname = ''] = urlPath.split(/[?#]/u)
  const local = pathname.startsWith(context.base)
    ? pathname.slice(context.base.length)
    : pathname

  if (local.endsWith('/')) return path.join(context.dist, `${local}index.html`)

  const file = path.join(context.dist, local)

  return existsSync(file) && statSync(file).isDirectory()
    ? path.join(file, 'index.html')
    : file
}

const checkHtml = (
  context: Context,
  errors: string[],
  file: string,
  html: string,
): void => {
  const name = path.relative(context.dist, file)

  for (const [tag] of html.matchAll(LINK_TAG)) {
    const { href, hreflang, rel } = getAttributes(tag)

    if (!href) continue

    // Icons and the manifest are copied from the `public` directory as they
    // are, so VuePress never prefixes them with the base.
    if (
      rel === 'icon' ||
      rel === 'apple-touch-icon' ||
      rel === 'mask-icon' ||
      rel === 'manifest'
    ) {
      if (!href.startsWith(context.base)) {
        errors.push(
          `${name}: "${href}" is not served under the base "${context.base}"`,
        )
      } else if (!existsSync(toFile(context, href))) {
        errors.push(`${name}: "${href}" misses its file in the build`)
      }
    }

    // Absolute URLs are built by joining the origin, the base and the page
    // path, so a doubled base means one of them already contains the other.
    if (rel === 'canonical' || (rel === 'alternate' && hreflang)) {
      if (!href.startsWith(context.siteUrl)) {
        errors.push(
          `${name}: "${href}" is not an absolute URL of ${context.siteUrl}`,
        )
      } else if (href.startsWith(context.doubledBase)) {
        errors.push(`${name}: "${href}" repeats the base path`)
      }
    }
  }

  for (const [tag] of html.matchAll(META_TAG)) {
    const { content, property } = getAttributes(tag)

    if (property !== 'og:url' || !content) continue

    if (!content.startsWith(context.siteUrl)) {
      errors.push(
        `${name}: "og:url" of "${content}" is not under ${context.siteUrl}`,
      )
    } else if (content.startsWith(context.doubledBase)) {
      errors.push(`${name}: "og:url" of "${content}" repeats the base path`)
    }
  }
}

const checkSitemap = async (
  context: Context,
  errors: string[],
  file: string,
): Promise<void> => {
  const name = path.relative(context.dist, file)

  for (const { groups } of (await readFile(file, 'utf8')).matchAll(
    SITEMAP_LOCATION,
  )) {
    const loc = groups?.loc

    if (!loc) continue

    if (!loc.startsWith(context.siteUrl))
      errors.push(`${name}: "${loc}" is not under ${context.siteUrl}`)
    else if (loc.startsWith(context.doubledBase))
      errors.push(`${name}: "${loc}" repeats the base path`)
    else if (!existsSync(toFile(context, new URL(loc).pathname)))
      errors.push(`${name}: "${loc}" misses its page in the build`)
  }
}

const checkRobots = async (
  context: Context,
  errors: string[],
  file: string,
): Promise<void> => {
  const expected = `Sitemap: ${context.siteUrl}sitemap.xml`

  if (!(await readFile(file, 'utf8')).includes(expected)) {
    errors.push(
      `${path.relative(context.dist, file)}: "${expected}" is missing`,
    )
  }
}

const checkManifest = async (
  context: Context,
  errors: string[],
  file: string,
  href: string,
): Promise<void> => {
  const name = path.relative(context.dist, file)
  const { icons, start_url: startUrl } = JSON.parse(
    await readFile(file, 'utf8'),
  ) as { icons?: { src: string }[]; start_url?: string }

  // Browsers resolve the URLs of a manifest against the manifest itself, so a
  // manifest inside a sub path must use relative URLs instead of a hard coded
  // base. Any other URL there breaks the PWA of the mirror.
  const url = new URL(href, context.siteUrl)

  for (const target of [startUrl, ...(icons ?? []).map((icon) => icon.src)]) {
    if (target === undefined) {
      errors.push(`${name}: "start_url" is missing`)

      continue
    }

    const resolved = new URL(target, url)
    const pathname = `${resolved.pathname}${resolved.search}`

    if (!resolved.href.startsWith(context.siteUrl))
      errors.push(`${name}: "${target}" resolves to "${resolved.href}"`)

    if (!existsSync(toFile(context, pathname)))
      errors.push(`${name}: "${target}" misses its file in the build`)
  }
}

/**
 * Check a docs build for sub path deployment regressions.
 *
 * The docs are published twice: the main site is served by the
 * `ecosystem.vuejs.press` origin at `/`, while the GitHub Pages mirror is
 * served by the `vuepress.github.io` origin at `/ecosystem/`. A build is only
 * deployable when every site-local URL of the HTML, the sitemap and the web app
 * manifest lives under the base of that deployment, and when every absolute URL
 * points at the origin serving it.
 *
 * @param options - The directory, base path and origin of the build /
 *   构建产物所在的目录、基础路径与源站
 * @returns The deployment problems, empty when the build is deployable /
 *   部署问题列表，构建可部署时为空
 */
export const checkDeployment = async ({
  base,
  dist,
  hostname,
}: DeploymentCheckOptions): Promise<string[]> => {
  if (!existsSync(dist)) return [`"${dist}" is missing, build the docs first`]

  const context: Context = {
    base,
    dist,
    doubledBase: `${hostname}${base}${base}`,
    siteUrl: `${hostname}${base}`,
  }
  const errors: string[] = []
  const files = await walk(dist)
  const pages = await Promise.all(
    files
      .filter((file) => path.relative(dist, file).endsWith('.html'))
      .map(async (file) => ({ file, html: await readFile(file, 'utf8') })),
  )
  const sitemap = files.find(
    (file) => path.relative(dist, file) === 'sitemap.xml',
  )
  const robots = files.find(
    (file) => path.relative(dist, file) === 'robots.txt',
  )
  const manifests = new Set<string>()

  for (const { file, html } of pages) {
    checkHtml(context, errors, file, html)

    for (const [tag] of html.matchAll(LINK_TAG)) {
      const { href, rel } = getAttributes(tag)

      if (rel === 'manifest' && href) manifests.add(href)
    }
  }

  await Promise.all([
    ...(sitemap ? [checkSitemap(context, errors, sitemap)] : []),
    ...(robots ? [checkRobots(context, errors, robots)] : []),
    ...[...manifests].map(async (href) =>
      checkManifest(context, errors, toFile(context, href), href),
    ),
  ])

  return errors
}
