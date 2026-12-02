import { describe, expect, it } from 'vitest'

import {
  resolveThemeLocaleText,
  THEME_LOCALES,
} from '../../src/shared/locales/index.js'

const canonicalLanguageCodes = [
  'en',
  'zh',
  'zh-TW',
  'de',
  'de-AT',
  'vi',
  'uk',
  'ru',
  'pt',
  'pt-BR',
  'pl',
  'sk',
  'fr',
  'es',
  'it',
  'ja',
  'tr',
  'ko',
  'fi',
  'hu',
  'id',
  'nl',
]

describe('built-in texts', () => {
  it('should ship every supported language in the canonical order', () => {
    expect(THEME_LOCALES.map(([langs]) => langs[0])).toStrictEqual(
      canonicalLanguageCodes,
    )
  })

  it('should use the same fields in every language', () => {
    const fields = Object.keys(THEME_LOCALES[0][1])

    for (const [, text] of THEME_LOCALES)
      expect(Object.keys(text)).toStrictEqual(fields)
  })

  it('should translate every field of every language', () => {
    const emptyFields = THEME_LOCALES.flatMap(([langs, text]) =>
      Object.keys(text)
        .filter((field) => text[field as keyof typeof text].trim() === '')
        .map((field) => `${langs[0]}.${field}`),
    )

    expect(emptyFields).toStrictEqual([])
  })

  it('should resolve the text of an exact language code', () => {
    expect(resolveThemeLocaleText('zh-CN').navMenuLabel).toBe('主导航')
    expect(resolveThemeLocaleText('de-AT').navMenuLabel).toBe('Hauptnavigation')
  })

  it('should resolve every declared language code to its own text', () => {
    for (const [langs, text] of THEME_LOCALES) {
      for (const code of langs)
        expect(resolveThemeLocaleText(code)).toStrictEqual(text)
    }
  })

  it('should resolve the text with the script subtag', () => {
    expect(resolveThemeLocaleText('zh-Hant-HK').navMenuLabel).toBe('主導覽')
  })

  it('should prefer the script subtag over the region of the language', () => {
    expect(resolveThemeLocaleText('zh-Hans-HK').navMenuLabel).toBe('主导航')
  })

  it('should resolve the text case-insensitively', () => {
    expect(resolveThemeLocaleText('zh-hk').navMenuLabel).toBe('主導覽')
    expect(resolveThemeLocaleText('ZH-HANT-HK').navMenuLabel).toBe('主導覽')
    expect(resolveThemeLocaleText('de-at').navMenuLabel).toBe('Hauptnavigation')
  })

  it('should use Traditional Chinese in Hong Kong and Macau', () => {
    expect(resolveThemeLocaleText('zh-HK').navMenuLabel).toBe('主導覽')
    expect(resolveThemeLocaleText('zh-MO').navMenuLabel).toBe('主導覽')
  })

  it('should resolve the text by the language code', () => {
    expect(resolveThemeLocaleText('de-CH').navMenuLabel).toBe('Hauptnavigation')
    expect(resolveThemeLocaleText('en-GB').navMenuLabel).toBe('Main Navigation')
  })

  it('should fall back to the English text for an unknown language', () => {
    expect(resolveThemeLocaleText('xx-YY')).toStrictEqual(THEME_LOCALES[0][1])
    expect(resolveThemeLocaleText('')).toStrictEqual(THEME_LOCALES[0][1])
  })
})
