import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { appendSEO } from '../../src/node/appendSEO.js'
import {
  getAlternatePaths,
  getCover,
  getImages,
} from '../../src/node/utils/index.js'

vi.mock(import('../../src/node/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getAlternatePaths: vi.fn<typeof actual.getAlternatePaths>(
      actual.getAlternatePaths,
    ),
    getCover: vi.fn<typeof actual.getCover>(actual.getCover),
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
        'zh/README.md': '# 首页',
      },
    })

    appendSEO(app, { hostname: 'https://example.com' })

    expect(vi.mocked(getAlternatePaths)).toHaveBeenCalledTimes(app.pages.length)
    expect(vi.mocked(getCover)).toHaveBeenCalledTimes(app.pages.length)
    expect(vi.mocked(getImages)).toHaveBeenCalledTimes(app.pages.length)

    app.cleanup()
  })
})
