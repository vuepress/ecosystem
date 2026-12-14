import { describe, expect, it } from 'vitest'

import { photoSwipeLocaleInfo } from '../../src/node/locales.js'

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

const expectedFields = [
  'arrowNext',
  'arrowPrev',
  'close',
  'download',
  'errorMsg',
  'fullscreen',
  'zoom',
]

// `$1` and `:name` placeholders must keep their shape in every translation
const placeholderPattern = /:\w+|\$\d+/gu

const getValues = (data: object): string[] =>
  Object.values(data).filter(
    (value): value is string => typeof value === 'string',
  )

const getPlaceholders = (data: object): string[] =>
  getValues(data)
    .flatMap((value) => value.match(placeholderPattern) ?? [])
    .sort()

describe('photoSwipe locales', () => {
  it('should ship the supported languages in the canonical order', () => {
    expect(
      photoSwipeLocaleInfo.map(([codes]) => codes),
      'the shipped language groups differ from the supported ones',
    ).toStrictEqual(supportedLanguages)
  })

  it('should define the same fields for every language', () => {
    for (const [codes, data] of photoSwipeLocaleInfo) {
      expect(
        Object.keys(data).sort(),
        `locale ${codes.join(', ')} has unexpected fields`,
      ).toStrictEqual(expectedFields)

      for (const value of getValues(data)) {
        expect(
          value.trim(),
          `locale ${codes.join(', ')} has an empty translation`,
        ).not.toBe('')
      }
    }
  })

  // The translations of this plugin do not use placeholders, so this asserts
  // that none was introduced. Update it when a placeholder is added.
  it('should not introduce any placeholder in the translations', () => {
    expect(
      photoSwipeLocaleInfo.flatMap(([, data]) => getPlaceholders(data)),
      'unexpected placeholders in the translations',
    ).toStrictEqual([])
  })
})
