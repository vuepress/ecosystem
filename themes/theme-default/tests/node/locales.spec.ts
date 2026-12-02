import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import {
  resolveThemeI18n,
  themeI18nInfo,
} from '../../src/node/locales/index.js'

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
    expect(themeI18nInfo.map(([langs]) => langs[0])).toStrictEqual(
      canonicalLanguageCodes,
    )
  })

  it('should use the same fields in every language', () => {
    const fields = Object.keys(themeI18nInfo[0][1])

    for (const [, text] of themeI18nInfo)
      expect(Object.keys(text)).toStrictEqual(fields)
  })

  it('should translate every field of every language', () => {
    const emptyFields = themeI18nInfo.flatMap(([langs, text]) =>
      Object.keys(text)
        .filter((field) => text[field as keyof typeof text].trim() === '')
        .map((field) => `${langs[0]}.${field}`),
    )

    expect(emptyFields).toStrictEqual([])
  })

  it('should resolve the text of an exact language code', () => {
    expect(resolveThemeI18n('zh-CN').navMenuLabel).toBe('主导航')
    expect(resolveThemeI18n('de-AT').navMenuLabel).toBe('Hauptnavigation')
  })

  it('should resolve every declared language code to its own text', () => {
    for (const [langs, text] of themeI18nInfo) {
      for (const code of langs)
        expect(resolveThemeI18n(code)).toStrictEqual(text)
    }
  })

  it('should resolve the text with the script subtag', () => {
    expect(resolveThemeI18n('zh-Hant-HK').navMenuLabel).toBe('主導覽')
  })

  it('should prefer the script subtag over the region of the language', () => {
    expect(resolveThemeI18n('zh-Hans-HK').navMenuLabel).toBe('主导航')
  })

  it('should resolve the text case-insensitively', () => {
    expect(resolveThemeI18n('zh-hk').navMenuLabel).toBe('主導覽')
    expect(resolveThemeI18n('ZH-HANT-HK').navMenuLabel).toBe('主導覽')
    expect(resolveThemeI18n('de-at').navMenuLabel).toBe('Hauptnavigation')
  })

  it('should use Traditional Chinese in Hong Kong and Macau', () => {
    expect(resolveThemeI18n('zh-HK').navMenuLabel).toBe('主導覽')
    expect(resolveThemeI18n('zh-MO').navMenuLabel).toBe('主導覽')
  })

  it('should resolve the text by the language code', () => {
    expect(resolveThemeI18n('de-CH').navMenuLabel).toBe('Hauptnavigation')
    expect(resolveThemeI18n('en-GB').navMenuLabel).toBe('Main Navigation')
  })

  it('should fall back to the English text for an unknown language', () => {
    expect(resolveThemeI18n('xx-YY')).toStrictEqual(themeI18nInfo[0][1])
    expect(resolveThemeI18n('')).toStrictEqual(themeI18nInfo[0][1])
  })
})

const clientDir = fileURLToPath(new URL('../../src/client', import.meta.url))

const clientSources = readdirSync(clientDir, {
  recursive: true,
  encoding: 'utf8',
})
  .filter((file) => /\.(?:js|ts|vue)$/u.test(file))
  .map((file) => ({
    file,
    source: readFileSync(path.join(clientDir, file), 'utf8'),
  }))

describe('client entry', () => {
  it('should not import the built-in texts at runtime', () => {
    expect(clientSources.length).toBeGreaterThan(0)

    // The texts are injected with `define`, so a runtime import of the
    // built-in texts would bundle the whole table into the client.
    const runtimeImport =
      /(?:import|export)\s+(?!type\s)[^'"]*from\s+['"][^'"]*locales/u

    expect(
      clientSources
        .filter(({ source }) => runtimeImport.test(source))
        .map(({ file }) => file),
    ).toStrictEqual([])
  })
})
