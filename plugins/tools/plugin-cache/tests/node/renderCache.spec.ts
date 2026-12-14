import { setTimeout as delay } from 'node:timers/promises'

import { createTestApp, createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'
import type { Markdown, MarkdownEnv } from 'vuepress/markdown'
import { fs, hash } from 'vuepress/utils'

import { highlightCache } from '../../src/node/highlightCache.js'
import type {
  CacheData,
  RenderCacheController,
} from '../../src/node/renderCache.js'
import {
  renderCacheWithFilesystem,
  renderCacheWithMemory,
  restoreCachedEnv,
} from '../../src/node/renderCache.js'
import { writeJSON } from '../../src/node/utils.js'

const CACHE_DIR = 'markdown/rendered'
const META_FILE = '_metadata.json'

type RenderImpl = (input: string, env: MarkdownEnv) => void

// Wait for the cache writes before the temporary directory is removed
const flushCaches = async (
  caches: (RenderCacheController | null)[],
): Promise<void> => {
  await Promise.all(caches.map(async (cache) => cache?.flush()))
}

// Create a markdown instance whose render calls the given implementation
const createCountedMarkdown = (
  render: RenderImpl,
  html = '<p>rendered</p>',
): Markdown =>
  ({
    render: (input: string, env: MarkdownEnv = {}): string => {
      render(input, env)
      return html
    },
  }) as unknown as Markdown

// Create a markdown instance whose render result depends on the frontmatter
const createTitleMarkdown = (render: () => void): Markdown =>
  ({
    render: (_input: string, env: MarkdownEnv = {}): string => {
      render()
      return `<p>${env.frontmatter?.title ?? ''}</p>`
    },
  }) as unknown as Markdown

// Block the thread for `time` ms so that the render exceeds the I/O speed
const busyWait = (time: number): void => {
  const end = Date.now() + time

  while (Date.now() < end) {
    // wait
  }
}

describe(renderCacheWithMemory, () => {
  it('should reuse the cached render result for unchanged input', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    // fake timers avoid the debounced cache write after the temp dir is removed
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createCountedMarkdown((input, env) => {
        calls += 1
        ;(env as Record<string, unknown>).fromFirstRender = true
      })

      await renderCacheWithMemory(md, app)

      expect(md.render('# a', { filePathRelative: 'a.md' })).toBe(
        '<p>rendered</p>',
      )
      expect(calls).toBe(1)

      // the same file path with the same input is served from the cache
      const nextEnv: MarkdownEnv = { filePathRelative: 'a.md' }

      expect(md.render('# a', nextEnv)).toBe('<p>rendered</p>')
      expect(calls).toBe(1)
      // the cached env is merged back into the new env
      expect((nextEnv as Record<string, unknown>).fromFirstRender).toBe(true)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should re-render when the input changed', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      md.render('# a', { filePathRelative: 'a.md' })
      md.render('# b', { filePathRelative: 'a.md' })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not cache when the file path is unknown', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      md.render('# a', {})
      md.render('# a', {})

      expect(calls).toBe(2)
    } finally {
      app.cleanup()
    }
  })

  it('should cache renders in build mode when the cache does not exist yet', async () => {
    const app = await createTestApp()

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      const controller = await renderCacheWithMemory(md, app)

      expect(controller).not.toBeNull()

      expect(md.render('# a', { filePathRelative: 'a.md' })).toBe(
        '<p>rendered</p>',
      )

      await controller?.flush()

      const cache = (await fs.readJSON(
        `${app.dir.cache(CACHE_DIR)}/_cache.json`,
      )) as Record<string, { content: string }>

      expect(cache['a.md'].content).toBe('<p>rendered</p>')
      expect(calls).toBe(1)
    } finally {
      app.cleanup()
    }
  })
})

describe('cache key', () => {
  it('should re-render when the page frontmatter changes', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createTitleMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      expect(
        md.render('# a', {
          filePathRelative: 'a.md',
          frontmatter: { title: 'A' },
        }),
      ).toBe('<p>A</p>')

      const nextEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { title: 'B' },
      }

      expect(md.render('# a', nextEnv)).toBe('<p>B</p>')
      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should fingerprint the app configuration once for every page', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      // the getter counts how many times the markdown options are traversed
      let reads = 0
      let calls = 0

      Object.defineProperty(app.options.markdown, 'fingerprintProbe', {
        configurable: true,
        enumerable: true,
        get: () => {
          reads += 1
          return 'probe'
        },
      })

      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      md.render('# a', { filePathRelative: 'a.md' })
      // a hit must not read the configuration again either
      md.render('# a', { filePathRelative: 'a.md' })
      md.render('# b', { filePathRelative: 'b.md' })
      md.render('# c', { filePathRelative: 'c.md' })

      expect(calls).toBe(3)
      // the configuration is the same for every page, it is fingerprinted once
      expect(reads).toBe(1)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not reuse the cache written with another base', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const firstMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.base = '/first/'
      const firstCache = await renderCacheWithMemory(firstMd, app)

      firstMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })
      await firstCache!.flush()

      // another build with another base must not reuse the entries
      const secondMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.base = '/second/'
      await renderCacheWithMemory(secondMd, app)

      secondMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not reuse the cache written in another mode', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const firstMd = createCountedMarkdown(() => {
        calls += 1
      })
      const firstCache = await renderCacheWithMemory(firstMd, app)

      firstMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })
      await firstCache!.flush()

      // another build in dev mode must not reuse the entries of the build
      const secondMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.env.isBuild = false
      app.env.isDev = true
      await renderCacheWithMemory(secondMd, app)

      secondMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not reuse the cache written with other markdown options', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const firstMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.markdown.headers = { level: [2, 3] }
      const firstCache = await renderCacheWithMemory(firstMd, app)

      firstMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })
      await firstCache!.flush()

      // another build with other markdown options must not reuse the entries
      const secondMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.markdown.headers = { level: [2, 3, 4] }
      await renderCacheWithMemory(secondMd, app)

      secondMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should re-render only when the source of a markdown function changes', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const firstMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.markdown.highlight = (): string => 'first'
      const firstCache = await renderCacheWithMemory(firstMd, app)

      firstMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })
      await firstCache!.flush()

      // a different function reference with the same source is a cache hit
      const secondMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.markdown.highlight = (): string => 'first'
      await renderCacheWithMemory(secondMd, app)

      secondMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })

      expect(calls).toBe(1)

      // a changed source is a cache miss
      const thirdMd = createCountedMarkdown(() => {
        calls += 1
      })

      app.options.markdown.highlight = (): string => 'second'
      await renderCacheWithMemory(thirdMd, app)

      thirdMd.render('# a', { filePathRelative: 'a.md', frontmatter: {} })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should disable the cache when the configuration cannot be fingerprinted', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      // the base takes part in the fingerprint and cannot be read
      Object.defineProperty(app.options, 'base', {
        configurable: true,
        get: () => {
          throw new Error('nope')
        },
      })

      await renderCacheWithMemory(md, app)

      expect(() => md.render('# a', { filePathRelative: 'a.md' })).not.toThrow()

      // the cache is disabled: the page is rendered instead of being cached
      md.render('# a', { filePathRelative: 'a.md' })

      expect(calls).toBe(2)
      // the failure is only reported for the first page
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should keep the current env and restore the derived fields on a hit', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = {
        render: (_input: string, env: MarkdownEnv = {}): string => {
          calls += 1
          // simulate the markdown render: parse the file frontmatter into env
          // and stash the derived fields, including a plugin specific one
          env.frontmatter = { ...env.frontmatter, fromFile: true }
          env.title = 'Rendered title'
          env.headers = [
            { level: 2, title: 'hi', slug: 'hi', link: '#hi', children: [] },
          ]
          ;(env as Record<string, unknown>).pluginStash = 'stashed'

          return '<p>rendered</p>'
        },
      } as unknown as Markdown

      await renderCacheWithMemory(md, app)

      md.render('# a', {
        base: '/first/',
        filePathRelative: 'a.md',
        frontmatter: { title: 'A' },
      })

      const nextEnv: MarkdownEnv = {
        base: '/second/',
        filePathRelative: 'a.md',
        frontmatter: { title: 'A' },
      }

      expect(md.render('# a', nextEnv)).toBe('<p>rendered</p>')
      expect(calls).toBe(1)

      // the current frontmatter and base are not overwritten by the old ones
      expect(nextEnv.base).toBe('/second/')
      expect(nextEnv.frontmatter?.title).toBe('A')
      // the file frontmatter and the plugin fields are restored
      expect((nextEnv.frontmatter as Record<string, unknown>).fromFile).toBe(
        true,
      )
      expect(nextEnv.title).toBe('Rendered title')
      expect(nextEnv.headers).toHaveLength(1)
      expect((nextEnv as Record<string, unknown>).pluginStash).toBe('stashed')
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should merge the file frontmatter with the page frontmatter on a hit', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const { markdown } = app
      const render = markdown.render.bind(markdown)

      markdown.render = (input: string, env: MarkdownEnv = {}): string => {
        calls += 1
        return render(input, env)
      }

      await renderCacheWithMemory(markdown, app)

      const input = '---\ntitle: Hello\n---\n\n# hi\n'
      const firstEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { lang: 'en' },
      }

      markdown.render(input, firstEnv)

      expect(firstEnv.frontmatter).toMatchObject({ lang: 'en', title: 'Hello' })

      const nextEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { lang: 'en' },
      }

      markdown.render(input, nextEnv)

      // the render is skipped, the cached frontmatter is restored
      expect(calls).toBe(1)
      expect(nextEnv.frontmatter).toMatchObject({ lang: 'en', title: 'Hello' })
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should let the cached frontmatter win over the page frontmatter', () => {
    const env: MarkdownEnv = { base: '/new/', frontmatter: { lang: 'en' } }

    restoreCachedEnv(env, {
      base: '/old/',
      filePath: '/old/a.md',
      filePathRelative: 'a.md',
      frontmatter: { lang: 'ja', title: 'Hello' },
      headers: [
        { level: 2, title: 'hi', slug: 'hi', link: '#hi', children: [] },
      ],
      title: 'Rendered title',
    })

    // the cached frontmatter is the result of a cold render, where the file
    // frontmatter is spread after the page one and wins on a shared key
    expect(env.frontmatter).toStrictEqual({ lang: 'ja', title: 'Hello' })
    // the fields bound to the current page are never taken from the cache
    expect(env.base).toBe('/new/')
    expect(env.filePath).toBeUndefined()
    expect(env.filePathRelative).toBeUndefined()
    // the derived fields are restored
    expect(env.headers).toHaveLength(1)
    expect(env.title).toBe('Rendered title')
  })

  it('should render the same frontmatter as a cold render on a hit', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const { markdown } = app
      const render = markdown.render.bind(markdown)

      markdown.render = (input: string, env: MarkdownEnv = {}): string => {
        calls += 1
        return render(input, env)
      }

      await renderCacheWithMemory(markdown, app)

      const input = '---\ntitle: File title\n---\n\n# hi\n'
      const pageFrontmatter = { title: 'Page title' }

      const firstEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { ...pageFrontmatter },
      }

      markdown.render(input, firstEnv)

      // the file frontmatter wins on a cold render
      expect(firstEnv.frontmatter).toMatchObject({ title: 'File title' })

      const nextEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { ...pageFrontmatter },
      }

      markdown.render(input, nextEnv)

      // the render is skipped, the result must still match the cold render
      expect(calls).toBe(1)
      expect(nextEnv.frontmatter).toMatchObject({ title: 'File title' })
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should keep a BigInt in the cache key', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const { markdown } = app
      const render = markdown.render.bind(markdown)

      markdown.render = (input: string, env: MarkdownEnv = {}): string => {
        calls += 1
        return render(input, env)
      }

      await renderCacheWithMemory(markdown, app)

      // `JSON.stringify` throws on a `BigInt`, it is serialized instead
      const env: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { id: 1n },
      }

      expect(() => markdown.render('# hi', env)).not.toThrow()
      expect(() => markdown.render('# hi', { ...env })).not.toThrow()
      expect(calls).toBe(1)

      // the `BigInt` still takes part in the key
      markdown.render('# hi', {
        filePathRelative: 'a.md',
        frontmatter: { id: 2n },
      })

      expect(calls).toBe(2)
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not cache a page whose key cannot be built', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      let calls = 0
      const { markdown } = app
      const render = markdown.render.bind(markdown)

      markdown.render = (input: string, env: MarkdownEnv = {}): string => {
        calls += 1
        return render(input, env)
      }

      await renderCacheWithMemory(markdown, app)

      // `JSON.stringify` calls `toJSON` before the replacer, so this value
      // cannot take part in the key
      const frontmatter = {
        toJSON(): void {
          throw new Error('nope')
        },
      }

      expect(() =>
        markdown.render('# hi', { filePathRelative: 'a.md', frontmatter }),
      ).not.toThrow()
      expect(calls).toBe(1)

      // a page without a key is rendered on every run instead of being cached
      // under a key that ignores its configuration
      markdown.render('# hi', { filePathRelative: 'a.md', frontmatter })

      expect(calls).toBe(2)
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not reuse a cached page when its key cannot be built', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      // the first run caches the page under a complete key
      md.render('# hi', {
        filePathRelative: 'a.md',
        frontmatter: { title: 'A' },
      })

      expect(calls).toBe(1)

      md.render('# hi', {
        filePathRelative: 'a.md',
        frontmatter: { title: 'A' },
      })

      expect(calls).toBe(1)

      // the next run cannot build a key, the cached entry must be ignored
      // instead of being reused without its configuration
      const frontmatter = {
        title: 'B',
        toJSON(): never {
          throw new Error('nope')
        },
      }

      md.render('# hi', { filePathRelative: 'a.md', frontmatter })

      expect(calls).toBe(2)

      md.render('# hi', { filePathRelative: 'a.md', frontmatter })

      expect(calls).toBe(3)
    } finally {
      warn.mockRestore()
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should snapshot the frontmatter of the cached env', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      const firstEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { head: [['meta', { name: 'description' }]] },
      }

      md.render('# hi', firstEnv)

      // a plugin appends to the page frontmatter after the render, see
      // plugin-feed and plugin-seo
      ;(firstEnv.frontmatter as unknown as { head: unknown[] }).head.push([
        'meta',
        { name: 'og:title' },
      ])

      const nextEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: { head: [['meta', { name: 'description' }]] },
      }

      md.render('# hi', nextEnv)

      expect(calls).toBe(1)
      // the appended value belongs to the page, a hit must not replay it
      expect(nextEnv.frontmatter).toStrictEqual({
        head: [['meta', { name: 'description' }]],
      })
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not share the cached containers with the page', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      const createEnv = (): MarkdownEnv => ({
        filePathRelative: 'a.md',
        frontmatter: { tags: ['a'] },
      })

      const firstEnv = createEnv()

      md.render('# hi', firstEnv)
      ;(firstEnv.frontmatter as unknown as { tags: string[] }).tags.push(
        'polluted',
      )

      const secondEnv = createEnv()

      md.render('# hi', secondEnv)

      expect(calls).toBe(1)
      expect(secondEnv.frontmatter).toStrictEqual({ tags: ['a'] })
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should not share the other cached containers with the page', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    vi.useFakeTimers()

    try {
      let calls = 0
      const md = createCountedMarkdown(() => {
        calls += 1
      })

      await renderCacheWithMemory(md, app)

      const createEnv = (): MarkdownEnv => ({
        filePathRelative: 'a.md',
        headers: [
          { level: 1, title: 'A', slug: 'a', link: '#a', children: [] },
        ],
        importedFiles: ['a.svg'],
      })

      const firstEnv = createEnv()

      md.render('# hi', firstEnv)

      // `headers` and `importedFiles` are the containers of the env, a plugin
      // appending to them after the render must not grow the cache entry
      firstEnv.headers?.push({
        level: 2,
        title: 'B',
        slug: 'b',
        link: '#b',
        children: [],
      })
      firstEnv.importedFiles?.push('b.svg')

      const nextEnv = createEnv()

      md.render('# hi', nextEnv)

      expect(calls).toBe(1)
      expect(nextEnv.headers).toHaveLength(1)
      expect(nextEnv.importedFiles).toStrictEqual(['a.svg'])
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })
})

describe('cache write', () => {
  it('should not throw when the cached env cannot be written', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const md = createCountedMarkdown(() => {
        busyWait(20)
      })

      await renderCacheWithFilesystem(md, app)

      // a `BigInt` in the frontmatter cannot be serialized by `JSON.stringify`,
      // the page is rendered but not cached, without an unhandled rejection
      expect(() =>
        md.render('# hi', {
          filePathRelative: 'a.md',
          frontmatter: { id: 1n },
        }),
      ).not.toThrow()

      await delay(300)

      expect(warn).toHaveBeenCalledTimes(1)
      await expect(
        fs.pathExists(`${app.dir.cache(CACHE_DIR)}/${META_FILE}`),
      ).resolves.toBe(false)
    } finally {
      warn.mockRestore()
      app.cleanup()
    }
  })
})

describe('cache control', () => {
  it('should write the debounced cache on flush', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))
    // fake timers keep the debounce from firing on its own
    vi.useFakeTimers()

    try {
      const md = createCountedMarkdown(() => {})
      const controller = await renderCacheWithMemory(md, app)
      const metaFile = `${app.dir.cache(CACHE_DIR)}/${META_FILE}`
      const cacheFile = `${app.dir.cache(CACHE_DIR)}/_cache.json`

      expect(controller).not.toBeNull()

      md.render('# a', { filePathRelative: 'a.md' })

      // the debounced write has not run yet
      await expect(fs.pathExists(metaFile)).resolves.toBe(false)

      await controller!.flush()

      await expect(fs.readJSON(metaFile)).resolves.toStrictEqual({
        'a.md': expect.any(String),
      })

      const cache = (await fs.readJSON(cacheFile)) as Record<string, unknown>

      expect(Object.keys(cache)).toStrictEqual(['a.md'])
    } finally {
      vi.useRealTimers()
      app.cleanup()
    }
  })

  it('should prune the entries of the removed pages', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    try {
      const md = createCountedMarkdown(() => {})
      const controller = await renderCacheWithMemory(md, app)

      md.render('# a', { filePathRelative: 'a.md' })
      md.render('# b', { filePathRelative: 'b.md' })

      await controller!.flush()

      const metaFile = `${app.dir.cache(CACHE_DIR)}/${META_FILE}`
      const cacheFile = `${app.dir.cache(CACHE_DIR)}/_cache.json`

      expect(
        Object.keys((await fs.readJSON(metaFile)) as object),
      ).toStrictEqual(['a.md', 'b.md'])

      await controller!.prune(['a.md'])

      // both the metadata and the cache lose the removed page
      expect(
        Object.keys((await fs.readJSON(metaFile)) as object),
      ).toStrictEqual(['a.md'])
      expect(
        Object.keys((await fs.readJSON(cacheFile)) as object),
      ).toStrictEqual(['a.md'])
    } finally {
      app.cleanup()
    }
  })

  it('should remove the cache files of the removed pages', async () => {
    const app = await createTestApp()
    const cacheDir = app.dir.cache(CACHE_DIR)

    await fs.ensureDir(cacheDir)

    try {
      const md = createCountedMarkdown(() => {
        busyWait(20)
      }, '<p>slow</p>')
      const controller = await renderCacheWithFilesystem(md, app)

      md.render('# a', { filePathRelative: 'a.md' })
      md.render('# b', { filePathRelative: 'b.md' })

      await controller!.flush()

      const aFile = `${cacheDir}/${hash('a.md')}`
      const bFile = `${cacheDir}/${hash('b.md')}`

      await expect(fs.pathExists(aFile)).resolves.toBe(true)
      await expect(fs.pathExists(bFile)).resolves.toBe(true)

      await controller!.prune(['a.md'])

      const metadata = await fs.readJSON(`${cacheDir}/${META_FILE}`)

      expect(Object.keys(metadata as object)).toStrictEqual(['a.md'])
      // the cache file of the removed page is deleted, the kept one stays
      await expect(fs.pathExists(aFile)).resolves.toBe(true)
      await expect(fs.pathExists(bFile)).resolves.toBe(false)
    } finally {
      app.cleanup()
    }
  })
})

describe(writeJSON, () => {
  it('should write through a temporary file without leaving it behind', async () => {
    const app = await createTestApp()
    const cacheDir = app.dir.cache(CACHE_DIR)
    const filepath = `${cacheDir}/${META_FILE}`

    try {
      await fs.ensureDir(cacheDir)

      // the writes of the same file are serialized, the last one wins
      await Promise.all([
        writeJSON(filepath, { a: '1' }),
        writeJSON(filepath, { a: '2' }),
        writeJSON(filepath, { a: '3' }),
      ])

      await expect(fs.readdir(cacheDir)).resolves.toStrictEqual([META_FILE])
      await expect(fs.readJSON(filepath)).resolves.toStrictEqual({ a: '3' })
    } finally {
      app.cleanup()
    }
  })

  it('should remove the temporary file when the write fails', async () => {
    const app = await createTestApp()
    const cacheDir = app.dir.cache(CACHE_DIR)
    // a directory cannot be replaced by a file, the rename fails after the
    // temporary file is written
    const filepath = `${cacheDir}/${META_FILE}`

    try {
      await fs.ensureDir(filepath)

      await expect(writeJSON(filepath, { a: '1' })).rejects.toThrow(
        /EISDIR|EPERM|EACCES|ENOTEMPTY|rename/u,
      )

      const files = await fs.readdir(cacheDir)

      expect(files).toStrictEqual([META_FILE])
    } finally {
      app.cleanup()
    }
  })
})

describe(renderCacheWithFilesystem, () => {
  it('should fingerprint the app configuration once for every page', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    try {
      // the getter counts how many times the markdown options are traversed
      let reads = 0
      let calls = 0

      Object.defineProperty(app.options.markdown, 'fingerprintProbe', {
        configurable: true,
        enumerable: true,
        get: () => {
          reads += 1
          return 'probe'
        },
      })

      const md = createCountedMarkdown(() => {
        calls += 1
      })

      const cache = await renderCacheWithFilesystem(md, app)

      md.render('# a', { filePathRelative: 'a.md' })
      md.render('# b', { filePathRelative: 'b.md' })
      md.render('# c', { filePathRelative: 'c.md' })

      expect(calls).toBe(3)
      // the configuration is the same for every page, it is fingerprinted once
      expect(reads).toBe(1)

      await cache!.flush()
    } finally {
      app.cleanup()
    }
  })

  it('should reuse the cached render result on a later run', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    const caches: (RenderCacheController | null)[] = []

    try {
      let firstCalls = 0
      const firstMd = createCountedMarkdown(() => {
        firstCalls += 1
        busyWait(20)
      }, '<p>slow</p>')

      caches.push(await renderCacheWithFilesystem(firstMd, app))

      expect(firstMd.render('# a', { filePathRelative: 'a.md' })).toBe(
        '<p>slow</p>',
      )
      expect(firstCalls).toBe(1)

      // the cache file is written asynchronously, and the metadata is written
      // after a debounce
      await delay(300)

      // a new run reads the metadata and the cached file from the disk
      let secondCalls = 0
      const secondMd = createCountedMarkdown(() => {
        secondCalls += 1
      })

      caches.push(await renderCacheWithFilesystem(secondMd, app))

      expect(secondMd.render('# a', { filePathRelative: 'a.md' })).toBe(
        '<p>slow</p>',
      )
      expect(secondCalls).toBe(0)
    } finally {
      await flushCaches(caches)
      app.cleanup()
    }
  })

  it('should re-render when the frontmatter changes on a later run', async () => {
    const app = await createTestApp()

    await fs.ensureDir(app.dir.cache(CACHE_DIR))

    const caches: (RenderCacheController | null)[] = []

    try {
      let firstCalls = 0
      const firstMd = createCountedMarkdown(() => {
        firstCalls += 1
        busyWait(20)
      }, '<p>slow</p>')

      caches.push(await renderCacheWithFilesystem(firstMd, app))

      firstMd.render('# a', {
        filePathRelative: 'a.md',
        frontmatter: { title: 'A' },
      })

      expect(firstCalls).toBe(1)

      await delay(300)

      // the same content with a different frontmatter must not reuse the cache
      let secondCalls = 0
      const secondMd = createCountedMarkdown(() => {
        secondCalls += 1
      })

      caches.push(await renderCacheWithFilesystem(secondMd, app))

      secondMd.render('# a', {
        filePathRelative: 'a.md',
        frontmatter: { title: 'B' },
      })

      expect(secondCalls).toBe(1)
    } finally {
      await flushCaches(caches)
      app.cleanup()
    }
  })

  it('should snapshot the env of the cached page when it is rendered', async () => {
    const app = await createTestApp()
    const cacheDir = app.dir.cache(CACHE_DIR)

    await fs.ensureDir(cacheDir)

    const caches: (RenderCacheController | null)[] = []

    try {
      const md = {
        render: (_input: string, env: MarkdownEnv = {}): string => {
          busyWait(20)
          // simulate the markdown render: parse the file frontmatter into env
          // and stash the derived fields
          env.frontmatter = {
            ...env.frontmatter,
            head: [['meta', { name: 'description' }]],
          }
          env.headers = [
            { level: 1, title: 'A', slug: 'a', link: '#a', children: [] },
          ]

          return '<p>slow</p>'
        },
      } as unknown as Markdown

      caches.push(await renderCacheWithFilesystem(md, app))

      const firstEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: {},
      }

      expect(md.render('# hi', firstEnv)).toBe('<p>slow</p>')

      // a plugin appends to the page after `md.render` returns, see
      // plugin-feed and plugin-seo
      ;(firstEnv.frontmatter as unknown as { head: unknown[] }).head.push([
        'meta',
        { name: 'og:title' },
      ])
      firstEnv.headers?.push({
        level: 2,
        title: 'B',
        slug: 'b',
        link: '#b',
        children: [],
      })

      await caches[0]!.flush()

      const cached = (await fs.readJSON(
        `${cacheDir}/${hash('a.md')}`,
        'utf-8',
      )) as CacheData

      // the cache stores the render result, the values appended to the page
      // afterwards must not be baked into it
      expect(cached.env.frontmatter?.head).toStrictEqual([
        ['meta', { name: 'description' }],
      ])
      expect(cached.env.headers).toHaveLength(1)

      // a later run restores the render result instead of the page appends
      let secondCalls = 0
      const secondMd = createCountedMarkdown(() => {
        secondCalls += 1
      }, '<p>slow</p>')

      caches.push(await renderCacheWithFilesystem(secondMd, app))

      const secondEnv: MarkdownEnv = {
        filePathRelative: 'a.md',
        frontmatter: {},
      }

      expect(secondMd.render('# hi', secondEnv)).toBe('<p>slow</p>')
      expect(secondCalls).toBe(0)
      expect(secondEnv.frontmatter?.head).toStrictEqual([
        ['meta', { name: 'description' }],
      ])
      expect(secondEnv.headers).toHaveLength(1)
    } finally {
      await flushCaches(caches)
      app.cleanup()
    }
  })

  it('should cache renders in build mode when the cache does not exist yet', async () => {
    const app = await createTestApp()

    try {
      const md = createCountedMarkdown(() => {
        busyWait(20)
      })

      const controller = await renderCacheWithFilesystem(md, app)

      expect(controller).not.toBeNull()

      md.render('# a', { filePathRelative: 'a.md' })

      await controller?.flush()

      const metadata = (await fs.readJSON(
        `${app.dir.cache(CACHE_DIR)}/${META_FILE}`,
      )) as Record<string, string>

      expect(Object.keys(metadata)).toStrictEqual(['a.md'])
    } finally {
      app.cleanup()
    }
  })
})

describe(highlightCache, () => {
  it('should cache the highlight result in dev mode', () => {
    const md = createTestMarkdown()
    const app = { env: { isDev: true } } as App

    let calls = 0
    const highlight = (): string => {
      calls += 1
      return '<pre>highlighted</pre>'
    }

    md.options.highlight = highlight
    highlightCache(md, app)

    expect(md.options.highlight?.('code', 'ts', '')).toBe(
      '<pre>highlighted</pre>',
    )
    expect(md.options.highlight?.('code', 'ts', '')).toBe(
      '<pre>highlighted</pre>',
    )
    expect(calls).toBe(1)

    md.options.highlight?.('other', 'ts', '')

    expect(calls).toBe(2)
  })

  it('should keep the highlight untouched outside dev mode', async () => {
    const md = createTestMarkdown()
    const highlight = (): string => '<pre>highlighted</pre>'

    md.options.highlight = highlight

    const app = await createTestApp()

    try {
      highlightCache(md, app)

      expect(md.options.highlight).toBe(highlight)
    } finally {
      app.cleanup()
    }
  })
})
