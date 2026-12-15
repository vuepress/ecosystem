import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { revealJsLocaleInfo } from '../../src/node/locales.js'
import { revealJsPlugin } from '../../src/node/revealJsPlugin.js'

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

describe('reveal.js locales', () => {
  it('should ship navigation labels for every supported language', () => {
    expect(
      revealJsLocaleInfo.flatMap(([codes]) => codes),
      'the shipped language codes differ from the supported ones',
    ).toStrictEqual(supportedLanguages.flat())

    for (const [, data] of revealJsLocaleInfo) {
      expect(data.menu.trim()).not.toBe('')
      expect(data.back.trim()).not.toBe('')
      expect(data.home.trim()).not.toBe('')
    }
  })

  it('should label the navigation buttons in the locale of the site', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US' },
        '/fr/': { lang: 'fr-FR' },
        '/zh/': { lang: 'zh-CN' },
      },
      plugins: [revealJsPlugin()],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__REVEALJS_LOCALES__).toMatchObject({
        '/': {
          menu: 'Toggle navigation menu',
          back: 'Go back',
          home: 'Go home',
        },
        '/fr/': {
          menu: 'Afficher ou masquer le menu de navigation',
          back: 'Retour',
          home: 'Accueil',
        },
        '/zh/': {
          menu: '切换导航菜单',
          back: '返回上一页',
          home: '返回首页',
        },
      })
    } finally {
      app.cleanup()
    }
  })

  it('should allow the navigation labels to be overridden with the locales option', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [
        revealJsPlugin({
          locales: {
            '/': { menu: 'Open menu' },
          },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__REVEALJS_LOCALES__).toStrictEqual({
        '/': {
          menu: 'Open menu',
          back: 'Go back',
          home: 'Go home',
        },
      })
    } finally {
      app.cleanup()
    }
  })
})
