import path from 'node:path'

import { markdownHintPlugin } from '@vuepress/plugin-markdown-hint'
import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { ThemeObject } from 'vuepress/core'

import { classicTheme } from '../../src/node/classicTheme.js'

vi.mock(import('@vuepress/plugin-markdown-hint'), () => ({
  markdownHintPlugin: vi.fn<() => { name: string }>(() => ({
    name: '@vuepress/plugin-markdown-hint',
  })),
}))

const createTheme = (): ThemeObject => classicTheme()

describe(classicTheme, () => {
  it('should alias the client components and modules', () => {
    const { alias } = createTheme()

    expect(alias).toMatchObject({
      '@theme/VPHome.vue': path.join(
        import.meta.dirname,
        '../../src/client/components/VPHome.vue',
      ),
      '@theme/useData': path.join(
        import.meta.dirname,
        '../../src/client/composables/useData.ts',
      ),
      '@theme/resolveAutoLink': path.join(
        import.meta.dirname,
        '../../src/client/utils/resolveAutoLink.ts',
      ),
    })
    // the folder barrel is not aliased, and nothing imports it
    expect(alias).not.toHaveProperty('@theme/index')
  })

  it('should extend the page with client data', async () => {
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'guide/index.md'),
      frontmatter: { icon: 'lucide:book', title: 'Guide' },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.filePathRelative).toBe('guide/index.md')
    expect(page.routeMeta.title).toBe(page.title)
    expect(page.routeMeta.icon).toBe('lucide:book')
  })

  it('should warn about a site-wide option in a locale config', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    classicTheme({
      locales: {
        '/warn-locale/': {
          label: '中文',
          sidebarSorter: ['order'],
        },
      },
    } as unknown as Parameters<typeof classicTheme>[0])

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "`locales['/warn-locale/'].sidebarSorter` option is a site-wide option",
      ),
    )

    warn.mockRestore()
  })

  it('should pass the root hint labels to the markdown hint plugin', () => {
    classicTheme({ tip: 'Tip', danger: 'Danger' })

    expect(markdownHintPlugin).toHaveBeenCalledWith({
      locales: {
        '/': { tip: 'Tip', caution: 'Danger' },
      },
    })
  })

  it('should only save a string icon into the route meta', async () => {
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'guide/svg.md'),
      frontmatter: { icon: { svg: '<svg></svg>' }, title: 'SVG' },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.routeMeta.icon).toBeUndefined()
  })
})
