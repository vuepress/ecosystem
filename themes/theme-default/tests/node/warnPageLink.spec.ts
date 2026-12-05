import path from 'node:path'

import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { MockInstance } from 'vitest'

import { defaultTheme } from '../../src/node/defaultTheme.js'

const createPage = async (
  filePath: string,
  frontmatter: Record<string, unknown>,
): Promise<string> => {
  const app = await createTestApp()
  const page = await createTestPage(app, {
    filePath: path.join(app.dir.source(), filePath),
    frontmatter,
  })

  await defaultTheme().extendsPage?.(page, app)

  return page.path
}

const getWarnings = (warn: MockInstance): string[] =>
  warn.mock.calls.map((call) => String(call[0]))

describe('frontmatter pager links', () => {
  it('should warn about a path-like `prev` string', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    const pagePath = await createPage('guide/absolute-prev.md', {
      prev: '/guide/a.html',
    })
    const warnings = getWarnings(warn)

    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('`prev`')
    expect(warnings[0]).toContain(pagePath)
    expect(warnings[0]).toContain('{ text:')

    warn.mockRestore()
  })

  it('should warn about a relative or file-like `next` string', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    const relativePath = await createPage('guide/relative-next.md', {
      next: './b.html',
    })
    const filePath = await createPage('guide/file-next.md', {
      next: 'guide/b.md',
    })
    const warnings = getWarnings(warn)

    expect(warnings).toHaveLength(2)
    expect(warnings[0]).toContain(relativePath)
    expect(warnings[1]).toContain(filePath)

    warn.mockRestore()
  })

  it('should not warn about a plain text or an object pager link', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    await createPage('guide/text-prev.md', { prev: 'Previous page' })
    await createPage('guide/object-next.md', {
      next: { text: 'Next page', link: '/guide/b.html' },
    })

    expect(getWarnings(warn)).toHaveLength(0)

    warn.mockRestore()
  })

  it('should warn only once for the same page and key', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'guide/duplicate-prev.md'),
      frontmatter: { prev: '/guide/a.html' },
    })
    const theme = defaultTheme()

    await theme.extendsPage?.(page, app)
    await theme.extendsPage?.(page, app)

    expect(getWarnings(warn)).toHaveLength(1)
    expect(getWarnings(warn)[0]).toContain(page.path)

    warn.mockRestore()
  })
})
