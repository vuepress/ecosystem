import { describe, expect, it, vi } from 'vitest'
import type { App, Page } from 'vuepress'

import {
  resolveLLMPages,
  resolveLLMPagesForLocales,
} from '../src/node/resolveLLMPages.js'

interface MatterResult {
  content: string
  data: Record<string, unknown>
}

const { matterMock } = vi.hoisted(() => ({
  matterMock: vi.fn<(content: string) => MatterResult>(),
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('gray-matter', async () => {
  const actual = await vi.importActual<{
    default: (content: string) => MatterResult
  }>('gray-matter')

  matterMock.mockImplementation(actual.default)

  return { default: matterMock }
})

const createPage = (page: Partial<Page>): Page =>
  ({
    path: '/page.md',
    pathLocale: '/',
    filePath: '/tmp/docs/page.md',
    frontmatter: {},
    content: '# Page\n',
    ...page,
  }) as Page

const createApp = (pages: Page[]): App =>
  ({
    pages,
    options: { markdown: {} },
    siteData: {
      locales: {
        '/': { lang: 'en' },
        '/zh/': { lang: 'zh' },
      },
    },
  }) as unknown as App

describe('@vuepress/plugin-llms > resolveLLMPages > parsing', () => {
  it('should parse the content of a page only once', async () => {
    matterMock.mockClear()
    const page = createPage({})
    const app = createApp([page])

    await resolveLLMPages(app, {
      stripHTML: true,
      filter: (): boolean => true,
      currentLocale: '/',
      transformMarkdown: (content: string): string => content,
    })

    expect(matterMock).toHaveBeenCalledTimes(1)
    expect(page.markdown).toBe('# Page\n')
  })

  it('should resolve pages of all locales in a single traversal', async () => {
    matterMock.mockClear()
    const app = createApp([
      createPage({ path: '/a.md' }),
      createPage({ path: '/zh/b.md', pathLocale: '/zh/' }),
      createPage({ path: '/zh/c.md', pathLocale: '/zh/' }),
    ])
    const filter = vi.fn<(page: Page) => boolean>((): boolean => true)
    const transformMarkdown = vi.fn<(content: string) => string>(
      (content: string): string => content,
    )

    const pagesByLocale = await resolveLLMPagesForLocales(app, {
      locales: ['/', '/zh/'],
      stripHTML: true,
      filter,
      transformMarkdown,
    })

    expect(pagesByLocale.get('/')).toHaveLength(1)
    expect(pagesByLocale.get('/zh/')).toHaveLength(2)
    expect(matterMock).toHaveBeenCalledTimes(3)
    expect(filter).toHaveBeenCalledTimes(3)
    expect(transformMarkdown).toHaveBeenCalledTimes(3)
  })
})
