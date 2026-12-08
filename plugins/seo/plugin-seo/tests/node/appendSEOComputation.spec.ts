import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { appendSEO } from '../../src/node/appendSEO.js'
import {
  getAlternatePaths,
  getCover,
  getImages,
} from '../../src/node/utils/index.js'

vi.mock(
  import('../../src/node/utils/getAlternatePaths.js'),
  async (importOriginal) => {
    const actual = await importOriginal()

    return {
      ...actual,
      getAlternatePaths: vi.fn<typeof actual.getAlternatePaths>(
        actual.getAlternatePaths,
      ),
    }
  },
)

vi.mock(import('../../src/node/utils/getCover.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getCover: vi.fn<typeof actual.getCover>(actual.getCover),
  }
})

vi.mock(import('../../src/node/utils/getImages.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getImages: vi.fn<typeof actual.getImages>(actual.getImages),
  }
})

describe(appendSEO, () => {
  it('should compute the per-page seo inputs only once', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en' },
        '/zh/': { lang: 'zh-CN' },
      },
      files: {
        'README.md':
          '---\ncover: /cover.png\n---\n# Home\n\n![alt](/image.png)',
        'guide/index.md': '# Guide',
        'disabled.md': '---\nseo: false\n---\n# Disabled\n\n![alt](/image.png)',
        'zh/README.md': '# 首页',
      },
    })

    appendSEO(app, { hostname: 'https://example.com' })

    const disabledPage = app.pages.find(({ path }) => path === '/disabled.html')

    expect(app.pages.length).toBeGreaterThan(1)
    expect(disabledPage).toBeDefined()
    expect(vi.mocked(getAlternatePaths)).toHaveBeenCalledTimes(app.pages.length)
    expect(vi.mocked(getCover)).toHaveBeenCalledTimes(app.pages.length - 1)
    expect(vi.mocked(getImages)).toHaveBeenCalledTimes(app.pages.length - 1)

    const serializedHead = JSON.stringify(disabledPage!.frontmatter.head)

    expect(serializedHead).not.toContain('application/ld+json')
    expect(serializedHead).not.toContain('og:image')

    app.cleanup()
  })
})
