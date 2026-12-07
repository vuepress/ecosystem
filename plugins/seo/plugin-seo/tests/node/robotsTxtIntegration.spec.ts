import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import { fs } from 'vuepress/utils'

import { sitemapPlugin } from '../../../plugin-sitemap/src/node/sitemapPlugin.js'
import { seoPlugin } from '../../src/node/seoPlugin.js'

const HOSTNAME = 'https://example.com'
const publicContent = 'User-agent: *\nDisallow: /secret/\n'
const sitemapDeclaration = `Sitemap: ${HOSTNAME}/sitemap.xml\n`

const preparePublicRobotsTxt = async (
  app: Awaited<ReturnType<typeof createTestApp>>,
  content: string,
): Promise<void> => {
  await fs.ensureDir(app.dir.public())
  await fs.writeFile(app.dir.public('robots.txt'), content, 'utf-8')
  await fs.ensureDir(app.dir.dest())
  await fs.copy(app.dir.public('robots.txt'), app.dir.dest('robots.txt'))
}

describe('robots.txt integration with plugin-sitemap', () => {
  it('should keep the sitemap declaration when sitemap runs before seo', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)

    await preparePublicRobotsTxt(app, publicContent)

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`${publicContent}\n${sitemapDeclaration}`)

    app.cleanup()
  })

  it('should keep the sitemap declaration and rules for a case-variant public file', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('Robots.txt'), publicContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    expect(
      (await fs.readdir(app.dir.dest())).filter(
        (filename) => filename.toLowerCase() === 'robots.txt',
      ),
    ).toStrictEqual(['robots.txt'])
    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`${publicContent}\n${sitemapDeclaration}`)

    app.cleanup()
  })

  it('should replace a stale sitemap declaration of a case variant', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)
    const contentWithStaleSitemap = `${publicContent}\nSitemap: https://old.example.com/sitemap.xml\n`

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(
      app.dir.public('Robots.txt'),
      contentWithStaleSitemap,
      'utf-8',
    )
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`${publicContent}\n${sitemapDeclaration}`)

    app.cleanup()
  })

  it('should keep the sitemap declaration when seo runs before sitemap', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)

    await preparePublicRobotsTxt(app, publicContent)

    await seo.onGenerated?.(app)
    await sitemap.onGenerated?.(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`${publicContent}\n${sitemapDeclaration}`)

    app.cleanup()
  })

  it('should not duplicate the default rule when sitemap runs first without a public file', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)

    await fs.ensureDir(app.dir.dest())

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    const robots = await fs.readFile(app.dir.dest('robots.txt'), 'utf-8')

    expect(robots).toBe(`${sitemapDeclaration}\nUser-agent:*\nDisallow:\n`)

    app.cleanup()
  })

  it('should use the latest rules when a case variant is rebuilt into an uncleaned dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)
    const v1Content = 'User-agent: *\nDisallow: /v1/\n'
    const v2Content = 'User-agent: *\nDisallow: /v2/\n'

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('Robots.txt'), v1Content, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    await fs.writeFile(app.dir.public('Robots.txt'), v2Content, 'utf-8')
    await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

    await sitemap.onGenerated?.(app)
    await seo.onGenerated?.(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`${v2Content}\n${sitemapDeclaration}`)

    app.cleanup()
  })

  it('should not duplicate the default rule when seo runs first without a public file', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const sitemap = sitemapPlugin({ hostname: HOSTNAME })(app)
    const seo = seoPlugin({ hostname: HOSTNAME })(app)

    await fs.ensureDir(app.dir.dest())

    await seo.onGenerated?.(app)
    await sitemap.onGenerated?.(app)

    const robots = await fs.readFile(app.dir.dest('robots.txt'), 'utf-8')

    expect(robots).toBe(`User-agent:*\nDisallow:\n\n${sitemapDeclaration}`)

    app.cleanup()
  })
})
