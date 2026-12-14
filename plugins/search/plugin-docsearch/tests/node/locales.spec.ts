import { describe, expect, it } from 'vitest'

import { docSearchLocaleInfo } from '../../src/node/locales.js'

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

describe('docSearch locales', () => {
  it('should ship the supported language codes in the canonical order', () => {
    expect(
      docSearchLocaleInfo.map(([codes]) => codes),
      'the shipped language codes differ from the supported ones',
    ).toStrictEqual(supportedLanguages)
  })

  it('should declare both the short and the exact Ukrainian locale code', () => {
    expect(
      docSearchLocaleInfo.find(([codes]) => codes.includes('uk'))?.[0],
      'the Ukrainian locale must be reachable through both `uk` and `uk-UA`',
    ).toStrictEqual(['uk', 'uk-UA'])
  })
})
