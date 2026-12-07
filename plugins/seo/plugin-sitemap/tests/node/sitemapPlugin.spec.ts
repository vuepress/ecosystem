import type { ServerResponse } from 'node:http'
import path from 'node:path'

import { customizeDevServer } from '@vuepress/helper'
import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Page } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { logger } from '../../src/node/logger.js'
import { sitemapPlugin } from '../../src/node/sitemapPlugin.js'

vi.mock(import('@vuepress/helper'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    customizeDevServer: vi.fn<typeof actual.customizeDevServer>(),
  }
})

describe(sitemapPlugin, () => {
  it('should not register any hook when `hostname` is missing', async () => {
    const app = await createTestApp()

    const plugin = sitemapPlugin({
      hostname: undefined as unknown as string,
    })(app)

    expect(plugin).toStrictEqual({ name: '@vuepress/plugin-sitemap' })

    app.cleanup()
  })

  it('should write the sitemap, the xsl and a new robots.txt on generated', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({ hostname: 'example.com/' })(app)

    await fs.ensureDir(app.dir.dest())
    await plugin.onGenerated?.(app)

    const sitemap = await fs.readFile(app.dir.dest('sitemap.xml'), 'utf-8')
    const xsl = await fs.readFile(app.dir.dest('sitemap.xsl'), 'utf-8')
    const robots = await fs.readFile(app.dir.dest('robots.txt'), 'utf-8')

    // hostname is normalized to `https://...` without trailing slash
    expect(sitemap).toContain('<loc>https://example.com/</loc>')
    expect(xsl).toContain('<?xml')
    expect(robots).toBe('Sitemap: https://example.com/sitemap.xml\n')

    app.cleanup()
  })

  it('should keep a non-http hostname untouched', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({ hostname: 'http://example.com/' })(app)

    await fs.ensureDir(app.dir.dest())
    await plugin.onGenerated?.(app)

    const sitemap = await fs.readFile(app.dir.dest('sitemap.xml'), 'utf-8')

    expect(sitemap).toContain('<loc>http://example.com/</loc>')

    app.cleanup()
  })

  it('should append the sitemap declaration to an existing robots.txt', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({ hostname: 'https://example.com' })(app)

    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(
      app.dir.dest('robots.txt'),
      'User-agent: *\nDisallow:\n',
      'utf-8',
    )
    await plugin.onGenerated?.(app)

    const robots = await fs.readFile(app.dir.dest('robots.txt'), 'utf-8')

    expect(robots).toBe(
      'User-agent: *\nDisallow:\n\nSitemap: https://example.com/sitemap.xml\n',
    )

    app.cleanup()
  })

  it('should replace an existing sitemap declaration in robots.txt', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({ hostname: 'https://example.com' })(app)

    await fs.ensureDir(app.dir.dest())
    await fs.writeFile(
      app.dir.dest('robots.txt'),
      'User-agent: *\nSitemap: https://old.example.com/sitemap.xml\nDisallow:\n',
      'utf-8',
    )
    await plugin.onGenerated?.(app)

    const robots = await fs.readFile(app.dir.dest('robots.txt'), 'utf-8')

    expect(robots).toBe(
      'User-agent: *\nSitemap: https://example.com/sitemap.xml\nDisallow:\n',
    )

    app.cleanup()
  })

  it('should write the sitemap to the configured filenames', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({
      hostname: 'https://example.com',
      sitemapFilename: 'map.xml',
      sitemapXSLFilename: 'map.xsl',
      sitemapXSLTemplate: '<!-- custom template -->',
    })(app)

    await fs.ensureDir(app.dir.dest())
    await plugin.onGenerated?.(app)

    await expect(
      fs.pathExists(path.join(app.dir.dest(), 'map.xml')),
    ).resolves.toBe(true)
    await expect(fs.readFile(app.dir.dest('map.xsl'), 'utf-8')).resolves.toBe(
      '<!-- custom template -->',
    )

    app.cleanup()
  })

  it('should create the parent directories of the sitemap files', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({
      hostname: 'https://example.com',
      sitemapFilename: 'maps/sitemap.xml',
      sitemapXSLFilename: 'maps/sitemap.xsl',
    })(app)

    await plugin.onGenerated?.(app)

    await expect(fs.pathExists(app.dir.dest('maps/sitemap.xml'))).resolves.toBe(
      true,
    )
    await expect(fs.pathExists(app.dir.dest('maps/sitemap.xsl'))).resolves.toBe(
      true,
    )

    app.cleanup()
  })

  it('should serve an up-to-date sitemap with the xml content type in dev', async () => {
    const app = await createTestApp({ files: { 'README.md': '# Home' } })
    const plugin = sitemapPlugin({
      hostname: 'https://example.com',
      devServer: true,
    })(app)

    await plugin.extendsBundlerOptions?.({}, app)

    const mockedCustomizeDevServer = vi.mocked(customizeDevServer)
    const sitemapCall = mockedCustomizeDevServer.mock.calls.find(
      (call) => call[2].path === 'sitemap.xml',
    )
    const request = {} as never
    const response = {
      setHeader: vi.fn<ServerResponse['setHeader']>(),
    } as unknown as ServerResponse

    expect(sitemapCall).toBeDefined()
    await expect(
      sitemapCall![2].response(request, response),
    ).resolves.toContain('<loc>https://example.com/</loc>')
    expect(response.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/xml',
    )

    app.pages.push({
      path: '/new.html',
      pathLocale: '/',
      frontmatter: {},
      data: {},
    } as Page)

    await expect(
      sitemapCall![2].response(request, response),
    ).resolves.toContain('https://example.com/new.html')

    app.cleanup()
  })

  it('should report a missing locale lang for each app instance', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})
    const createApp = (): Promise<Awaited<ReturnType<typeof createTestApp>>> =>
      createTestApp({
        debug: true,
        locales: {
          '/': { lang: 'en' },
          '/zh/': { lang: '' },
        },
        files: {
          'README.md': '# Home',
          'zh/README.md': '# 首页',
        },
      })

    const app1 = await createApp()
    await fs.ensureDir(app1.dir.dest())
    await sitemapPlugin({ hostname: 'https://example.com' })(
      app1,
    ).onGenerated?.(app1)

    expect(warn).toHaveBeenCalledTimes(1)

    const app2 = await createApp()
    await fs.ensureDir(app2.dir.dest())
    await sitemapPlugin({ hostname: 'https://example.com' })(
      app2,
    ).onGenerated?.(app2)

    expect(warn).toHaveBeenCalledTimes(2)

    app1.cleanup()
    app2.cleanup()
    warn.mockRestore()
  })

  it('should expose the plugin hooks', async () => {
    const app = await createTestApp()
    const plugin = sitemapPlugin({ hostname: 'https://example.com' })(app)

    expect(plugin.name).toBe('@vuepress/plugin-sitemap')
    expect(plugin.onGenerated).toBeTypeOf('function')
    expect(plugin.extendsBundlerOptions).toBeTypeOf('function')

    app.cleanup()
  })
})
