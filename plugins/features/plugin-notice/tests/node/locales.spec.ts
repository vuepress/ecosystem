import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { noticePlugin } from '../../src/node/index.js'
import { noticeLocaleInfo } from '../../src/node/locales.js'

// The canonical language list every plugin has to ship, see the repository guide
const supportedLanguages = [
  ['en', 'en-US'],
  ['zh', 'zh-CN', 'zh-Hans'],
  ['zh-TW', 'zh-Hant'],
  ['de', 'de-DE'],
  ['de-AT'],
  ['vi', 'vi-VN'],
  ['uk', 'uk-UA'],
  ['ru', 'ru-RU'],
  ['pt', 'pt-PT'],
  ['pt-BR'],
  ['pl', 'pl-PL'],
  ['sk', 'sk-SK'],
  ['fr', 'fr-FR'],
  ['es', 'es-ES'],
  ['it', 'it-IT'],
  ['ja', 'ja-JP'],
  ['tr', 'tr-TR'],
  ['ko', 'ko-KR'],
  ['fi', 'fi-FI'],
  ['hu', 'hu-HU'],
  ['id', 'id-ID'],
  ['nl', 'nl-NL'],
]

describe('notice locales', () => {
  it('should ship a close label for every supported language', () => {
    expect(
      noticeLocaleInfo.flatMap(([codes]) => codes),
      'the shipped language codes differ from the supported ones',
    ).toStrictEqual(supportedLanguages.flat())

    for (const [, data] of noticeLocaleInfo)
      expect(data.close.trim()).not.toBe('')
  })

  it('should label the close button in the locale of the site', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US' },
        '/fr/': { lang: 'fr-FR' },
        '/zh/': { lang: 'zh-CN' },
      },
      plugins: [noticePlugin({ config: [] })],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__NOTICE_LOCALES__).toMatchObject({
        '/': { close: 'Close' },
        '/fr/': { close: 'Fermer' },
        '/zh/': { close: '关闭' },
      })
    } finally {
      app.cleanup()
    }
  })

  it('should allow the close label to be overridden with the locales option', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [
        noticePlugin({
          config: [],
          locales: { '/': { close: 'Dismiss' } },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__NOTICE_LOCALES__).toStrictEqual({
        '/': { close: 'Dismiss' },
      })
    } finally {
      app.cleanup()
    }
  })
})
