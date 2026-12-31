import { describe, expect, it } from 'vitest'

import {
  createWordTokenizer,
  foldToken,
  getQueryPrefix,
} from '../src/shared/index.js'

describe(foldToken, () => {
  it('should fold the diacritics that fold into an ASCII letter', () => {
    expect(foldToken('café')).toBe('cafe')
    expect(foldToken('naïve')).toBe('naive')
    expect(foldToken('uber')).toBe('uber')
    expect(foldToken('über')).toBe('uber')
    expect(foldToken('iptal')).toBe('iptal')
    expect(foldToken('İptal')).toBe('Iptal')
  })

  it('should fold decomposed characters like their precomposed forms', () => {
    expect(foldToken('cafe\u0301')).toBe('cafe')
    expect(foldToken('cafe\u0301s')).toBe('cafes')
    expect(foldToken('cafe\u0301')).toBe(foldToken('café'))
  })

  it('should keep the letters that are not an accented letter', () => {
    // `ß` is a letter of its own rather than an accented letter, so it does not
    // fold
    expect(foldToken('straße')).toBe('straße')
  })

  it('should keep the letters that do not fold into an ASCII letter', () => {
    // Folding them would change how they are segmented, e.g. `です` would be
    // split into `て` and `す` by the segmenter
    expect(foldToken('です')).toBe('です')
    // Decomposed voiced marks belong to the grapheme and must not be folded
    expect(foldToken('て\u3099す')).toBe('です')
    expect(foldToken('中文')).toBe('中文')
    expect(foldToken('한국어')).toBe('한국어')
  })

  it('should fold Turkish `İ` that lowercases into `i` and a combining dot', () => {
    expect(foldToken('i\u0307')).toBe('i')
    expect(foldToken('i\u0307ptal')).toBe('iptal')
  })
})

describe(createWordTokenizer, () => {
  it('should split a text into its lowercased words', () => {
    expect(createWordTokenizer('en-US')('Hello, World!')).toStrictEqual([
      'hello',
      'world',
    ])
  })

  it('should keep the apostrophes of a word', () => {
    expect(createWordTokenizer('en-US')("It's a test")).toStrictEqual([
      "it's",
      'a',
      'test',
    ])
  })

  it('should split the words of the scripts without word separators', () => {
    expect(createWordTokenizer('zh-CN')('中文内容')).toStrictEqual([
      '中文',
      '内容',
    ])
  })

  it('should keep the repetitions of a word', () => {
    // The engines that score their results by term frequency rank a text
    // higher when a word is repeated, so the tokenizer must not deduplicate
    expect(createWordTokenizer('en-US')('vue vue unique')).toStrictEqual([
      'vue',
      'vue',
      'unique',
    ])
  })

  it('should keep the words that only differ by their diacritics', () => {
    expect(createWordTokenizer('fr-FR')('Café cafe')).toStrictEqual([
      'cafe',
      'cafe',
    ])
  })

  it('should normalize Turkish `İ` and `i` identically', () => {
    expect(createWordTokenizer('tr-TR')('İptal iptal')).toStrictEqual([
      'iptal',
      'iptal',
    ])
  })

  it('should fold decomposed words like their precomposed forms', () => {
    expect(createWordTokenizer('fr-FR')('Cafe\u0301s')).toStrictEqual(['cafes'])
    expect(createWordTokenizer('fr-FR')('Cafe\u0301s')).toStrictEqual(
      createWordTokenizer('fr-FR')('Cafés'),
    )
  })

  it('should fold Turkish dotted capital I before lowercasing', () => {
    expect(createWordTokenizer('tr-TR')('İptal')).toStrictEqual(['iptal'])
    expect(createWordTokenizer('tr-TR')('İptal')).toStrictEqual(
      createWordTokenizer('tr-TR')('iptal'),
    )
  })
})

describe(getQueryPrefix, () => {
  it('should preserve raw spacing before the last token', () => {
    const tokenize = createWordTokenizer('en-US')
    const query = '  VuePress   plu  '

    expect(getQueryPrefix(query, tokenize, 'plu')).toBe('  VuePress   ')
  })

  it('should preserve a prefix after a length-changing lowercase', () => {
    const tokenize = createWordTokenizer('tr-TR')
    const query = 'İstanbul plu'

    expect(getQueryPrefix(query, tokenize, 'plu')).toBe('İstanbul ')
  })

  it('should recognize a transformed final token', () => {
    const tokenize = (text: string): string[] =>
      text
        .toLowerCase()
        .split(/\s+/u)
        .filter(Boolean)
        .map((token) => token.replaceAll('ß', 's'))
    const query = '  VuePress/Straße  '

    expect(getQueryPrefix(query, tokenize, 'strase')).toBe('  VuePress/')
  })

  it('should use the last occurrence of a transformed token', () => {
    const tokenize = (text: string): string[] =>
      text
        .toLowerCase()
        .split(/\s+/u)
        .filter(Boolean)
        .map((token) => token.replaceAll('ß', 's'))

    expect(getQueryPrefix('strase straße', tokenize, 'strase')).toBe('strase ')
  })

  it('should preserve punctuation and CJK text before the last token', () => {
    const enTokenizer = createWordTokenizer('en-US')
    const zhTokenizer = createWordTokenizer('zh-CN')
    const query = 'İstanbul 你好世'

    expect(getQueryPrefix('VuePress/plu!', enTokenizer, 'plu')).toBe(
      'VuePress/',
    )
    expect(getQueryPrefix(query, zhTokenizer, '世')).toBe('İstanbul 你好')
  })
})
