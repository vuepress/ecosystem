import { describe, expect, it, vi } from 'vitest'
import type { Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import {
  getFullLocaleConfig,
  getLocaleData,
} from '../../src/node/locales/getFullLocaleConfig.js'
import type {
  DefaultLocaleInfo,
  LocaleDataConfig,
} from '../../src/node/locales/types.js'
import type { Logger } from '../../src/node/utils/logger.js'
import { emptyTheme } from '../__fixtures__/theme/empty.js'

const defaultLocaleInfo: DefaultLocaleInfo<{ text: string; label: string }> = [
  [
    ['en', 'en-US'],
    {
      text: 'English',
      label: 'US English',
    },
  ],
  [
    ['zh', 'zh-CN', 'zh-Hans'],
    {
      text: '简体中文',
      label: '简体中文',
    },
  ],
  [
    ['zh-TW', 'zh-Hant'],
    {
      text: '繁體中文',
      label: '繁體中文',
    },
  ],
  [
    ['ja', 'ja-JP'],
    {
      text: '日本',
      label: '日本',
    },
  ],
  [
    ['id', 'id-ID'],
    {
      text: 'Indonesia',
      label: 'Indonesia',
    },
  ],
  [
    ['nl', 'nl-NL'],
    {
      text: 'Dutch',
      label: 'Dutch',
    },
  ],
  [
    ['pt', 'pt-PT'],
    {
      text: 'Português',
      label: 'Português',
    },
  ],
]

describe('getFullLocaleConfig() should generate locale', () => {
  it('set default value for known language', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/tw/': { lang: 'zh-TW' },
        '/en/': { lang: 'en-US' },
        '/nl/': { lang: 'nl-NL' },
        '/ja/': { lang: 'ja-JP' },
        '/id/': { lang: 'id-ID' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    expect(
      getFullLocaleConfig({ app, default: defaultLocaleInfo }),
    ).toStrictEqual({
      '/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/tw/': {
        text: '繁體中文',
        label: '繁體中文',
      },
      '/en/': {
        text: 'English',
        label: 'US English',
      },
      '/ja/': {
        text: '日本',
        label: '日本',
      },
      '/id/': {
        text: 'Indonesia',
        label: 'Indonesia',
      },
      '/nl/': {
        text: 'Dutch',
        label: 'Dutch',
      },
    })
  })

  it("fallback to short lang if exact lang doesn't exist", () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-CA' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    expect(
      getFullLocaleConfig({ app, default: defaultLocaleInfo }),
    ).toStrictEqual({
      '/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/en/': {
        text: 'English',
        label: 'US English',
      },
    })
  })

  it('prefer user config if exists', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-US' },
        '/ja/': { lang: 'ja-JP' },
        '/id/': { lang: 'id-ID' },
        '/nl/': { lang: 'nl-NL' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const config = {
      '/': { text: '中文' },
      '/en/': { text: 'English' },
      '/id/': { text: 'Indonesia' },
      '/nl/': { text: 'Dutch' },
    }

    const locales = getFullLocaleConfig({
      app,
      default: defaultLocaleInfo,
      config,
    })

    expect(locales).toStrictEqual({
      '/': {
        text: '中文',
        label: '简体中文',
      },
      '/en/': {
        text: 'English',
        label: 'US English',
      },
      '/ja/': {
        text: '日本',
        label: '日本',
      },
      '/id/': {
        text: 'Indonesia',
        label: 'Indonesia',
      },
      '/nl/': {
        text: 'Dutch',
        label: 'Dutch',
      },
    })
  })

  describe('handle unknown locale', () => {
    it('should fallback to en', () => {
      const app = createBuildApp({
        locales: {
          '/': { lang: 'unknown-Language' },
          '/en/': { lang: 'en-US' },
          '/ja/': { lang: 'ja-JP' },
          '/id/': { lang: 'id-ID' },
          '/nl/': { lang: 'nl-NL' },
          '/unknown/': { lang: 'unknown-Language2' },
        },
        source: path.resolve(__dirname, './__fixtures__/src'),
        bundler: {} as Bundler,
        theme: emptyTheme,
      })

      const locales = getFullLocaleConfig({ app, default: defaultLocaleInfo })

      expect(locales).toStrictEqual({
        '/': {
          text: 'English',
          label: 'US English',
        },
        '/en/': {
          text: 'English',
          label: 'US English',
        },
        '/ja/': {
          text: '日本',
          label: '日本',
        },
        '/id/': {
          text: 'Indonesia',
          label: 'Indonesia',
        },
        '/nl/': {
          text: 'Dutch',
          label: 'Dutch',
        },
        '/unknown/': {
          text: 'English',
          label: 'US English',
        },
      })
    })

    it('should fallback to first language without en', () => {
      const app = createBuildApp({
        locales: {
          '/': { lang: 'unknown-Language' },
          '/en/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
          '/ja/': { lang: 'ja-JP' },
          '/id/': { lang: 'id-ID' },
          '/nl/': { lang: 'nl-NL' },
          '/unknown/': { lang: 'unknown-Language2' },
        },
        source: path.resolve(__dirname, './__fixtures__/src'),
        bundler: {} as Bundler,
        theme: emptyTheme,
      })

      const defaultLocaleInfoWithOutEn: DefaultLocaleInfo<{
        text: string
        label: string
      }> = [
        [
          ['zh', 'zh-CN', 'zh-Hans'],
          {
            text: '简体中文',
            label: '简体中文',
          },
        ],
        [
          ['zh-TW', 'zh-Hant'],
          {
            text: '繁體中文',
            label: '繁體中文',
          },
        ],
        [
          ['ja', 'ja-JP'],
          {
            text: '日本',
            label: '日本',
          },
        ],
        [
          ['id', 'id-ID'],
          {
            text: 'Indonesia',
            label: 'Indonesia',
          },
        ],
        [
          ['nl', 'nl-NL'],
          {
            text: 'Dutch',
            label: 'Dutch',
          },
        ],
      ]

      const locales = getFullLocaleConfig({
        app,
        default: defaultLocaleInfoWithOutEn,
      })

      expect(locales).toStrictEqual({
        '/': {
          text: '简体中文',
          label: '简体中文',
        },
        '/en/': {
          text: '简体中文',
          label: '简体中文',
        },
        '/zh/': {
          text: '简体中文',
          label: '简体中文',
        },
        '/ja/': {
          text: '日本',
          label: '日本',
        },
        '/id/': {
          text: 'Indonesia',
          label: 'Indonesia',
        },
        '/nl/': {
          text: 'Dutch',
          label: 'Dutch',
        },
        '/unknown/': {
          text: '简体中文',
          label: '简体中文',
        },
      })
    })
  })

  it('drop unused options', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-US' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({
      app,
      default: defaultLocaleInfo,
      config: {
        '/': {
          text: '简体中文',
          label: '简体中文',
        },
        '/test/': {
          text: 'Test',
          label: 'Test',
        },
        '/test2/': {
          text: 'Test2',
        },
      },
    })

    expect(locales).toStrictEqual({
      '/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/en/': {
        text: 'English',
        label: 'US English',
      },
    })
  })

  it('handle new locale', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-US' },
        '/ja/': { lang: 'ja-JP' },
        '/id/': { lang: 'id-ID' },
        '/nl/': { lang: 'nl-NL' },
        '/test/': { lang: 'test-Language' },
        '/test2/': { lang: 'test-Language2' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({
      app,
      default: defaultLocaleInfo,
      config: {
        '/test/': {
          text: 'Test',
          label: 'Test',
        },
        '/test2/': {
          text: 'Test2',
        },
      },
    })

    expect(locales).toStrictEqual({
      '/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/en/': {
        text: 'English',
        label: 'US English',
      },
      '/ja/': {
        text: '日本',
        label: '日本',
      },
      '/id/': {
        text: 'Indonesia',
        label: 'Indonesia',
      },
      '/nl/': {
        text: 'Dutch',
        label: 'Dutch',
      },
      '/test/': {
        text: 'Test',
        label: 'Test',
      },
      '/test2/': {
        text: 'Test2',
        label: 'US English',
      },
    })
  })

  it('fallback to same language if a region is not match', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/pt/': { lang: 'pt-BR' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({
      app,
      default: defaultLocaleInfo,
      config: {},
    })

    expect(locales).toStrictEqual({
      '/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/pt/': {
        text: 'Português',
        label: 'Português',
      },
    })
  })
})

describe('getFullLocaleConfig() with string locale data', () => {
  const stringLocaleInfo: DefaultLocaleInfo<string> = [
    [['en'], 'Search: $content'],
    [['en-US'], 'Search (US): $content'],
    [['zh', 'zh-CN', 'zh-Hans'], '分类: $content'],
    [['ja', 'ja-JP'], 'タグ: $content'],
  ]

  it('returns the resolved string for a known language', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-US' },
        '/ja/': { lang: 'ja-JP' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({ app, default: stringLocaleInfo })

    expect(locales).toStrictEqual({
      '/': '分类: $content',
      '/en/': 'Search (US): $content',
      '/ja/': 'タグ: $content',
    })
    // The string must be kept as-is rather than being iterated into an object
    expect(locales['/']).toBeTypeOf('string')
  })

  it('supports exact and short language fallback', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'en-US' },
        '/exact/': { lang: 'en-US' },
        '/short/': { lang: 'en-CA' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    expect(
      getFullLocaleConfig({ app, default: stringLocaleInfo }),
    ).toStrictEqual({
      '/': 'Search (US): $content',
      '/exact/': 'Search (US): $content',
      '/short/': 'Search: $content',
    })
  })

  it('prefers the user config and keeps other strings untouched', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en-US' },
        '/ja/': { lang: 'ja-JP' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    expect(
      getFullLocaleConfig({
        app,
        default: stringLocaleInfo,
        config: { '/': '自定义: $content', '/ja/': '' },
      }),
    ).toStrictEqual({
      '/': '自定义: $content',
      '/en/': 'Search (US): $content',
      '/ja/': '',
    })
  })
})

describe('getFullLocaleConfig() with non-plain locale data', () => {
  it('uses non-plain object data as-is instead of merging it', () => {
    const zhData = [{ text: '搜索' }]
    const arrayLocaleInfo: DefaultLocaleInfo<{ text: string }[]> = [
      [['en'], [{ text: 'Search' }]],
      [['zh', 'zh-CN'], zhData],
    ]

    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-CN' },
        '/en/': { lang: 'en' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({ app, default: arrayLocaleInfo })

    // `deepAssign` would iterate the array and turn it into an object of indexes
    expect(locales['/']).toBe(zhData)
    expect(locales['/en/']).toStrictEqual([{ text: 'Search' }])
  })

  it('uses non-plain user config as-is instead of merging it', () => {
    const userData = [{ text: '用户' }]
    const objectLocaleInfo: DefaultLocaleInfo<{ text: string }> = [
      [['en'], { text: 'Search' }],
      [['zh'], { text: '搜索' }],
    ]

    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    const locales = getFullLocaleConfig({
      app,
      default: objectLocaleInfo,
      // A non-plain value is allowed at runtime, and must not be merged either
      config: { '/': userData } as unknown as LocaleDataConfig<{
        text: string
      }>,
    })

    expect(locales['/']).toBe(userData)
  })
})

describe('getLocaleData()', () => {
  const localeInfo: DefaultLocaleInfo<string> = [
    [['en', 'en-US'], 'English'],
    [['zh', 'zh-CN', 'zh-Hans'], '简体中文'],
    [['zh-TW', 'zh-Hant'], '繁體中文'],
    [['de', 'de-DE'], 'Deutsch'],
    [['de-AT'], 'Deutsch (Österreich)'],
    [['pt', 'pt-PT'], 'Português'],
    [['pt-BR'], 'Português (Brasil)'],
  ]

  const createLogger = (): Logger =>
    ({ warn: vi.fn<(text?: string) => void>() }) as unknown as Logger

  it('strips subtags one by one from the right', () => {
    // `zh-Hant-HK` must fall back to `zh-Hant` (Traditional Chinese) before
    // the primary language `zh` (Simplified Chinese).
    for (const lang of ['zh-Hant-TW', 'zh-Hant-HK', 'zh-Hant-MO'])
      expect(getLocaleData(localeInfo, lang, createLogger())).toBe('繁體中文')

    expect(getLocaleData(localeInfo, 'zh-Hans-CN', createLogger())).toBe(
      '简体中文',
    )
    expect(getLocaleData(localeInfo, 'pt-BR', createLogger())).toBe(
      'Português (Brasil)',
    )
    expect(getLocaleData(localeInfo, 'de-AT', createLogger())).toBe(
      'Deutsch (Österreich)',
    )
    // A tag with an extension still resolves its language subtags
    expect(getLocaleData(localeInfo, 'en-US-u-hc-h12', createLogger())).toBe(
      'English',
    )
  })

  it('matches language codes case-insensitively', () => {
    for (const [lang, expected] of [
      ['en-us', 'English'],
      ['EN-US', 'English'],
      ['zh-tw', '繁體中文'],
      ['ZH-HANT-HK', '繁體中文'],
      ['pt-br', 'Português (Brasil)'],
      ['de-at', 'Deutsch (Österreich)'],
    ] as const)
      expect(getLocaleData(localeInfo, lang, createLogger())).toBe(expected)
  })

  it('does not warn when a fallback subtag matches', () => {
    const logger = createLogger()

    expect(getLocaleData(localeInfo, 'zh-Hant-HK', logger)).toBe('繁體中文')
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it('keeps existing behavior for primary language and unknown fallbacks', () => {
    expect(getLocaleData(localeInfo, 'de-CH', createLogger())).toBe('Deutsch')

    const logger = createLogger()

    expect(getLocaleData(localeInfo, 'unknown-Language', logger)).toBe(
      'English',
    )
    expect(logger.warn).toHaveBeenCalledWith(
      'unknown-Language is missing its i18n config',
    )
  })
})

describe('getFullLocaleConfig() with multi-segment language tags', () => {
  it('resolves script, region and case variants', () => {
    const app = createBuildApp({
      locales: {
        '/': { lang: 'zh-Hant-HK' },
        '/tw/': { lang: 'zh-Hant-TW' },
        '/mo/': { lang: 'zh-Hant-MO' },
        '/cn/': { lang: 'zh-Hans-CN' },
        '/us/': { lang: 'en-us' },
      },
      source: path.resolve(__dirname, './__fixtures__/src'),
      bundler: {} as Bundler,
      theme: emptyTheme,
    })

    expect(
      getFullLocaleConfig({ app, default: defaultLocaleInfo }),
    ).toStrictEqual({
      '/': {
        text: '繁體中文',
        label: '繁體中文',
      },
      '/tw/': {
        text: '繁體中文',
        label: '繁體中文',
      },
      '/mo/': {
        text: '繁體中文',
        label: '繁體中文',
      },
      '/cn/': {
        text: '简体中文',
        label: '简体中文',
      },
      '/us/': {
        text: 'English',
        label: 'US English',
      },
    })
  })
})
