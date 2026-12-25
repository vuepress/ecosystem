import { describe, expect, it } from 'vitest'

import { gitLocaleInfo as exportedLocaleInfo } from '../../src/node/index.js'
import { gitLocaleInfo } from '../../src/node/locales.js'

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

describe('plugin-git locale data', () => {
  it('should ship every canonical locale code in order', () => {
    expect(
      gitLocaleInfo.flatMap(([codes]) => codes),
      'the shipped language codes differ from the supported ones',
    ).toStrictEqual(supportedLanguages.flat())
  })

  it('should export the locale data from the node entry', () => {
    expect(exportedLocaleInfo).toBe(gitLocaleInfo)
  })
})
