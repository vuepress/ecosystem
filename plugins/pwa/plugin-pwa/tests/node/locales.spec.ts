import { describe, expect, it } from 'vitest'

import { pwaLocaleInfo } from '../../src/node/locales.js'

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

describe('the PWA locale data', () => {
  it('ships an acknowledgement label for every supported language', () => {
    expect(
      pwaLocaleInfo.flatMap(([codes]) => codes),
      'the shipped language codes differ from the supported ones',
    ).toStrictEqual(supportedLanguages.flat())

    for (const [, data] of pwaLocaleInfo) expect(data.gotIt.trim()).not.toBe('')
  })
})
