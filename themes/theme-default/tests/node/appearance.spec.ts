// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'
import { renderHead } from 'vuepress/utils'

import {
  createAppearanceScript,
  resolvePageAppearance,
} from '../../src/node/appearance.js'

const template = readFileSync(
  path.resolve(import.meta.dirname, '../../templates/build.html'),
  'utf8',
)

const resolveFirstPaint = (
  appearance: Parameters<typeof createAppearanceScript>[0],
  options: { storage?: string; prefersDark?: boolean } = {},
): { appearance: string; theme: string } => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: options.prefersDark ?? false })),
  )

  delete document.documentElement.dataset.appearance
  delete document.documentElement.dataset.theme

  localStorage.clear()
  if (options.storage !== undefined)
    localStorage.setItem('vuepress-color-scheme', options.storage)

  // oxlint-disable-next-line eslint/no-eval -- the generated script must be executed verbatim
  globalThis.eval(createAppearanceScript(appearance))

  return {
    appearance: document.documentElement.dataset.appearance!,
    theme: document.documentElement.dataset.theme!,
  }
}

describe('build template', () => {
  it('should not contain an inline appearance script', () => {
    // the script is injected into every page head instead, so that the
    // appearance of the page locale is applied
    expect(template).not.toContain('<script')
  })
})

describe(createAppearanceScript, () => {
  it('should paint the stored preference over the initial light mode', () => {
    expect(
      resolveFirstPaint({ initialValue: 'light' }, { storage: 'dark' }),
    ).toStrictEqual({
      appearance: 'light',
      theme: 'dark',
    })
    expect(resolveFirstPaint({ initialValue: 'light' })).toStrictEqual({
      appearance: 'light',
      theme: 'light',
    })
    expect(
      resolveFirstPaint({ initialValue: 'dark' }, { storage: 'light' }),
    ).toStrictEqual({
      appearance: 'dark',
      theme: 'light',
    })
  })

  it('should ignore the stored preference for a fixed appearance', () => {
    expect(resolveFirstPaint(false, { storage: 'dark' })).toStrictEqual({
      appearance: 'force-light',
      theme: 'light',
    })
    expect(resolveFirstPaint('force-dark', { storage: 'light' })).toStrictEqual(
      { appearance: 'force-dark', theme: 'dark' },
    )
  })

  it('should follow the stored preference and the system for auto', () => {
    expect(resolveFirstPaint(undefined, { storage: 'dark' })).toStrictEqual({
      appearance: 'auto',
      theme: 'dark',
    })
    expect(resolveFirstPaint(undefined, { prefersDark: true })).toStrictEqual({
      appearance: 'auto',
      theme: 'dark',
    })
    expect(resolveFirstPaint(undefined)).toStrictEqual({
      appearance: 'auto',
      theme: 'light',
    })
  })

  it('should map the classic color mode options', () => {
    expect(resolveFirstPaint(false)).toStrictEqual({
      appearance: 'force-light',
      theme: 'light',
    })
    expect(resolveFirstPaint({ initialValue: 'dark' })).toStrictEqual({
      appearance: 'dark',
      theme: 'dark',
    })
  })
})

describe(resolvePageAppearance, () => {
  it('should fall back to the theme appearance', () => {
    expect(resolvePageAppearance({ appearance: 'dark' }, '/')).toBe('dark')
    expect(resolvePageAppearance({}, '/guide/')).toBeUndefined()
  })

  it('should prefer the appearance of the page locale', () => {
    const themeData = {
      appearance: 'dark' as const,
      locales: {
        '/': { appearance: 'dark' as const },
        '/zh/': { appearance: { initialValue: 'light' as const } },
        '/zh-TW/': {},
      },
    }

    expect(resolvePageAppearance(themeData, '/guide/')).toBe('dark')
    expect(resolvePageAppearance(themeData, '/zh/guide/')).toStrictEqual({
      initialValue: 'light',
    })
    expect(resolvePageAppearance(themeData, '/zh-TW/guide/')).toBe('dark')
  })
})

describe('page appearance script', () => {
  it('should inject the script of the page locale into the page head', async () => {
    const { createTestApp, createTestPage } =
      await import('@vuepress/test-utils')
    const { defaultTheme } = await import('../../src/node/defaultTheme.js')
    const app = await createTestApp()
    const theme = defaultTheme({
      appearance: 'dark',
      locales: { '/zh/': { appearance: { initialValue: 'light' } } },
    })
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'zh/index.md'),
    })

    await theme.extendsPage!(page, app)

    const scripts = page.frontmatter.head?.filter(([tag]) => tag === 'script')

    expect(scripts).toHaveLength(1)
    expect(scripts?.[0]?.[2]).toContain('const appearance = "light"')
    // the script is inline, so it runs while the head is parsed instead of
    // waiting for an extra request

    const rendered = renderHead(scripts![0])

    expect(rendered.startsWith('<script>')).toBe(true)
    expect(rendered.endsWith('</script>')).toBe(true)
    expect(rendered).toContain('dataset.theme')
  })

  it('should keep the existing head entries and append the script', async () => {
    const { createTestApp, createTestPage } =
      await import('@vuepress/test-utils')
    const { defaultTheme } = await import('../../src/node/defaultTheme.js')
    const app = await createTestApp()
    const theme = defaultTheme({ appearance: 'dark' })
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'README.md'),
    })

    page.frontmatter.head = [['meta', { name: 'foo', content: 'bar' }]]
    await theme.extendsPage!(page, app)

    expect(page.frontmatter.head).toHaveLength(2)
    expect(page.frontmatter.head?.[0]).toStrictEqual([
      'meta',
      { name: 'foo', content: 'bar' },
    ])
    expect(page.frontmatter.head?.[1]?.[0]).toBe('script')
    // the head pipeline renders the entries in order, so the script stays
    // before the stylesheets that are appended by the bundler
    expect(
      page.frontmatter.head?.map((entry) => renderHead(entry)).join(''),
    ).toMatch(/<meta name="foo" content="bar"\/?><script>/u)
  })

  it('should not inject the script into the dev pages', async () => {
    const { createTestApp, createTestPage } =
      await import('@vuepress/test-utils')
    const { defaultTheme } = await import('../../src/node/defaultTheme.js')
    const app = await createTestApp()
    const theme = defaultTheme({ appearance: 'dark' })
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'README.md'),
    })

    ;(app.env as { isBuild: boolean }).isBuild = false
    await theme.extendsPage!(page, app)

    // dev mode applies the appearance in the client before the app mounts, a
    // page head script would only duplicate the work
    expect(page.frontmatter.head).toBeUndefined()
  })
})
