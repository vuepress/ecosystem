import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import { fs } from 'vuepress/utils'

import { generateRobotsTxt } from '../../src/node/generateRobotsTxt.js'

const publicContent = 'User-agent: *\nCrawl-delay: 5\n'
const generatedContent = 'User-agent:*\nDisallow:\n'

describe(generateRobotsTxt, () => {
  it('should keep the public content once when it has been copied to dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('robots.txt'), publicContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('robots.txt'), app.dir.dest('robots.txt'))

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(publicContent)

    app.cleanup()
  })

  it('should stay idempotent when the hook runs again without a clean dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const publicPath = app.dir.public('robots.txt')
    const destPath = app.dir.dest('robots.txt')

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(publicPath, publicContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(publicPath, destPath)

    // The dest directory is not cleaned between builds
    await generateRobotsTxt(app)
    await generateRobotsTxt(app)
    await generateRobotsTxt(app)

    await expect(fs.readFile(destPath, 'utf-8')).resolves.toBe(publicContent)

    app.cleanup()
  })

  it('should handle a case-variant public file without a second file', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('Robots.txt'), publicContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

    await generateRobotsTxt(app)

    await expect(fs.readdir(app.dir.dest())).resolves.toStrictEqual([
      'robots.txt',
    ])
    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(publicContent)

    app.cleanup()
  })

  it('should remove a stale case-variant file from dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('robots.txt'), publicContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(
      app.dir.dest('Robots.txt'),
      'User-agent: *\nDisallow: /\n',
      'utf-8',
    )

    await generateRobotsTxt(app)

    await expect(fs.readdir(app.dir.dest())).resolves.toStrictEqual([
      'robots.txt',
    ])
    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(publicContent)

    app.cleanup()
  })

  it.skipIf(process.platform !== 'linux')(
    'should prefer the canonical public file when both case variants exist',
    async () => {
      const app = await createTestApp({ files: { 'README.md': '# Home' } })

      await fs.ensureDir(app.dir.public())
      await fs.writeFile(app.dir.public('robots.txt'), publicContent, 'utf-8')
      await fs.writeFile(
        app.dir.public('Robots.txt'),
        'User-agent: *\nDisallow: /variant\n',
        'utf-8',
      )
      await fs.ensureDir(app.dir.dest())
      await fs.copy(app.dir.public('robots.txt'), app.dir.dest('robots.txt'))
      await fs.copy(app.dir.public('Robots.txt'), app.dir.dest('Robots.txt'))

      await generateRobotsTxt(app)

      await expect(fs.readdir(app.dir.dest())).resolves.toStrictEqual([
        'robots.txt',
      ])
      await expect(
        fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
      ).resolves.toBe(publicContent)

      app.cleanup()
    },
  )

  it('should match the user-agent rule case-insensitively', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const content = 'USER-AGENT: *\nDisallow: /secret/\n'

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('robots.txt'), content, 'utf-8')
    await fs.ensureDir(app.dir.dest())

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(content)

    app.cleanup()
  })

  it('should find a user-agent rule after comments and leading whitespace', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const content = '# site rules\n  User-agent : *\nDisallow: /secret/\n'

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('robots.txt'), content, 'utf-8')
    await fs.ensureDir(app.dir.dest())

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(content)

    app.cleanup()
  })

  it('should preserve the content already generated in dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const destContent =
      'User-agent: *\nDisallow: /secret/\n\nSitemap: https://example.com/sitemap.xml\n'

    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(app.dir.dest('robots.txt'), destContent, 'utf-8')

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(destContent)

    app.cleanup()
  })

  it('should append the default rule when the public file has no user-agent', async () => {
    const invalidContent = 'Disallow: /private\n'
    const app = await createTestApp({ files: { 'README.md': '# Home' } })

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('robots.txt'), invalidContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.copy(app.dir.public('robots.txt'), app.dir.dest('robots.txt'))

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(`Disallow: /private\n\n${generatedContent}`)

    app.cleanup()
  })

  it('should prefer the latest public rules over a stale canonical dest file', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const latestContent = 'User-agent: *\nDisallow: /v2/\n'
    const staleDestContent =
      'User-agent: *\nDisallow: /v1/\n\nSitemap: https://example.com/sitemap.xml\n'

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(app.dir.public('Robots.txt'), latestContent, 'utf-8')
    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(app.dir.dest('robots.txt'), staleDestContent, 'utf-8')

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(
      'User-agent: *\nDisallow: /v2/\n\nSitemap: https://example.com/sitemap.xml\n',
    )

    app.cleanup()
  })

  it('should replace a stale sitemap declaration with the one in dest', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const stalePublicContent =
      'User-agent: *\nDisallow: /\n\nSitemap: https://old.example.com/sitemap.xml\n'
    const destContent =
      'User-agent: *\nDisallow: /\n\nSitemap: https://new.example.com/sitemap.xml\n'

    await fs.ensureDir(app.dir.public())
    await fs.writeFile(
      app.dir.public('robots.txt'),
      stalePublicContent,
      'utf-8',
    )
    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(app.dir.dest('robots.txt'), destContent, 'utf-8')

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(destContent)

    app.cleanup()
  })

  it('should write the default rule when there is no robots.txt', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })

    await fs.ensureDir(app.dir.dest())

    await generateRobotsTxt(app)

    await expect(
      fs.readFile(app.dir.dest('robots.txt'), 'utf-8'),
    ).resolves.toBe(generatedContent)

    app.cleanup()
  })
})
