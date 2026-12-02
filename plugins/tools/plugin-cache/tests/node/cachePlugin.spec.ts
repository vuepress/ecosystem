import { tmpdir } from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { PluginObject } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import { cachePlugin } from '../../src/node/cachePlugin.js'

/**
 * `cachePlugin` is a no-op in CI unless `enableInCI` is enabled. Pin the CI
 * state so the tests behave the same on a local machine and on CI.
 *
 * `ci-info` has no default export, so the `import()` form of `vi.mock` cannot
 * be used here.
 */
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('ci-info', () => ({ default: { isCI: true } }))

describe(cachePlugin, () => {
  it('should be a no-op in CI unless enableInCI is enabled', () => {
    expect(cachePlugin() as PluginObject).not.toHaveProperty('extendsMarkdown')
    expect(cachePlugin({ enableInCI: true }) as PluginObject).toHaveProperty(
      'extendsMarkdown',
    )
  })

  it('should expose the markdown hook', () => {
    const plugin = cachePlugin({ enableInCI: true }) as PluginObject

    expect(plugin.name).toBe('@vuepress/plugin-cache')
    expect(plugin.extendsMarkdown).toBeTypeOf('function')
  })

  it('should cache the render result of the app markdown', async () => {
    const source = await fs.mkdtemp(path.join(tmpdir(), 'vuepress-cache-'))

    // the memory cache is only used when the cache directory already exists
    await fs.ensureDir(path.join(source, '.vuepress/.cache/markdown/rendered'))

    const app = await createTestApp({
      plugins: [cachePlugin({ enableInCI: true })],
      source,
    })

    try {
      await app.prepare()

      const rendered = app.markdown.render('# hi', { filePathRelative: 'a.md' })

      expect(rendered).toContain('>hi</span>')

      const cacheFile = app.dir.cache('markdown/rendered/_cache.json')

      // the cache is written after a debounce
      await delay(300)

      await expect(fs.pathExists(cacheFile)).resolves.toBe(true)

      const cache = (await fs.readJSON(cacheFile)) as Record<
        string,
        { content: string }
      >

      expect(Object.keys(cache)).toContain('a.md')
      expect(cache['a.md'].content).toBe(rendered)
    } finally {
      app.cleanup()
      await fs.remove(source)
    }
  })

  it('should keep the page frontmatter when the render is cached', async () => {
    const source = await fs.mkdtemp(path.join(tmpdir(), 'vuepress-cache-'))
    const files = { 'a.md': '---\ntitle: Hello\n---\n\n# hi\n' }
    const plugins = [cachePlugin({ enableInCI: true })]

    // the memory cache is only used when the cache directory already exists
    await fs.ensureDir(path.join(source, '.vuepress/.cache/markdown/rendered'))

    try {
      const firstApp = await createTestApp({ files, plugins, source })

      const firstPage = firstApp.pages.find(
        (page) => page.filePathRelative === 'a.md',
      )

      expect(firstPage?.frontmatter.title).toBe('Hello')
      expect(firstPage?.title).toBe('Hello')

      // the cache is written after a debounce
      await delay(300)
      firstApp.cleanup()

      // the second run reuses the cached render, the frontmatter parsed from
      // the markdown file must still be applied to the page
      const secondApp = await createTestApp({ files, plugins, source })

      try {
        const secondPage = secondApp.pages.find(
          (page) => page.filePathRelative === 'a.md',
        )

        expect(secondPage?.frontmatter.title).toBe('Hello')
        expect(secondPage?.title).toBe('Hello')
      } finally {
        secondApp.cleanup()
      }
    } finally {
      await fs.remove(source)
    }
  })
})
