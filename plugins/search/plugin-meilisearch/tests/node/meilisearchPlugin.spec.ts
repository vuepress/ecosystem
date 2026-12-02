import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { meilisearchPlugin } from '../../src/node/index.js'
import type { MeiliSearchLocaleOptions } from '../../src/shared/index.js'

describe('meilisearch plugin', () => {
  it('should resolve the options and the full locale config into the client defines', async () => {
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
              apiKey: 'ZH_API_KEY',
              host: 'https://zh.example.com',
              indexUid: 'zh-docs',
              searchParams: { filter: 'type=guide' },
              translations: { button: { buttonText: '自定义搜索' } },
            },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)
      const locales = defines.__ML_SEARCH_LOCALES__ as Record<
        string,
        MeiliSearchLocaleOptions
      >

      expect(defines.__ML_SEARCH_OPTIONS__).toMatchObject({
        apiKey: 'ROOT_API_KEY',
        host: 'https://root.example.com',
        indexUid: 'root-docs',
        searchParams: { filter: 'type=doc' },
      })
      // The root translations are used for the root locale
      expect(locales['/'].translations.button.buttonText).toBe('Root Search')
      // The full locale options are kept, and the user translations are merged over the built-in ones
      expect(locales['/zh/']).toMatchObject({
        apiKey: 'ZH_API_KEY',
        host: 'https://zh.example.com',
        indexUid: 'zh-docs',
        searchParams: { filter: 'type=guide' },
      })
      expect(locales['/zh/'].translations.button.buttonText).toBe('自定义搜索')
      expect(locales['/zh/'].translations.modal.searchDocsPlaceHolder).toBe(
        '搜索文档',
      )
    } finally {
      app.cleanup()
    }
  })

  it('should keep the root translations when the root locale overrides other options', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US', title: 'Home' },
      },
      plugins: [
        meilisearchPlugin({
          apiKey: 'ROOT_API_KEY',
          host: 'https://root.example.com',
          indexUid: 'root-docs',
          translations: { button: { buttonText: 'Root Search' } },
          locales: {
            '/': { indexUid: 'custom-docs' },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)
      const locales = defines.__ML_SEARCH_LOCALES__ as Record<
        string,
        MeiliSearchLocaleOptions
      >

      expect(locales['/'].indexUid).toBe('custom-docs')
      expect(locales['/'].translations.button.buttonText).toBe('Root Search')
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
              translations: {
                button: { buttonText: 'Custom Search' },
              },
            },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)
      const locales = defines.__ML_SEARCH_LOCALES__ as Record<
        string,
        MeiliSearchLocaleOptions
      >

      expect(locales['/'].translations.button.buttonText).toBe('Custom Search')
      expect(locales['/'].translations.button.buttonAriaLabel).toBe(
        'Root Search Aria Label',
      )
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
