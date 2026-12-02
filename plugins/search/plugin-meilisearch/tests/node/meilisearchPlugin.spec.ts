import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { meilisearchPlugin } from '../../src/node/index.js'
import type { MeiliSearchLocaleData } from '../../src/shared/index.js'

describe('meilisearch plugin', () => {
  it('should resolve the root options and the locale translations into the client defines', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US', title: 'Home' },
        '/zh/': { lang: 'zh-CN', title: '首页' },
      },
      plugins: [
        meilisearchPlugin({
          apiKey: 'ROOT_API_KEY',
          host: 'https://root.example.com',
          indexUid: 'root-docs',
          searchParams: { filter: 'type=doc' },
          translations: { button: { buttonText: 'Root Search' } },
          locales: {
            '/zh/': {
              button: { buttonText: '自定义搜索' },
            },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)
      const locales = defines.__ML_SEARCH_LOCALES__ as Record<
        string,
        MeiliSearchLocaleData
      >

      expect(defines.__ML_SEARCH_OPTIONS__).toMatchObject({
        apiKey: 'ROOT_API_KEY',
        host: 'https://root.example.com',
        indexUid: 'root-docs',
        searchParams: { filter: 'type=doc' },
      })
      expect(defines.__ML_SEARCH_OPTIONS__).not.toHaveProperty('locales')
      expect(defines.__ML_SEARCH_OPTIONS__).not.toHaveProperty('translations')
      // The root translations are used for the root locale
      expect(locales['/'].button.buttonText).toBe('Root Search')
      // The user locale translations are merged over the built-in ones
      expect(locales['/zh/'].button.buttonText).toBe('自定义搜索')
      expect(locales['/zh/'].modal.searchDocsPlaceHolder).toBe('搜索文档')
      // Only translations are localized, not the instance options
      expect(locales['/zh/']).not.toHaveProperty('indexUid')
    } finally {
      app.cleanup()
    }
  })

  it('should deep merge partial nested translations of the root locale', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US', title: 'Home' },
      },
      plugins: [
        meilisearchPlugin({
          apiKey: 'ROOT_API_KEY',
          host: 'https://root.example.com',
          indexUid: 'root-docs',
          translations: {
            button: {
              buttonText: 'Root Search',
              buttonAriaLabel: 'Root Search Aria Label',
            },
          },
          locales: {
            '/': {
              button: { buttonText: 'Custom Search' },
            },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)
      const locales = defines.__ML_SEARCH_LOCALES__ as Record<
        string,
        MeiliSearchLocaleData
      >

      expect(locales['/'].button.buttonText).toBe('Custom Search')
      expect(locales['/'].button.buttonAriaLabel).toBe('Root Search Aria Label')
    } finally {
      app.cleanup()
    }
  })

  it('should be a no-op when the required options are missing', async () => {
    const app = await createTestApp({
      plugins: [meilisearchPlugin({ apiKey: '', host: '', indexUid: '' })],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines).not.toHaveProperty('__ML_SEARCH_OPTIONS__')
      expect(defines).not.toHaveProperty('__ML_SEARCH_LOCALES__')
    } finally {
      app.cleanup()
    }
  })
})
