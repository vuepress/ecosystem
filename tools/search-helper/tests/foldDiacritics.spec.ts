import { describe, expect, it } from 'vitest'

import { foldDiacritics, foldText } from '../src/shared/index.js'

describe(foldDiacritics, () => {
  it('should fold diacritics', () => {
    expect(foldDiacritics('Café')).toBe('Cafe')
    expect(foldDiacritics('très')).toBe('tres')
    expect(foldDiacritics('schön')).toBe('schon')
    expect(foldDiacritics('hướng dẫn')).toBe('huong dan')
    expect(foldDiacritics('łączenie')).toBe('laczenie')
    expect(foldDiacritics('Ångström')).toBe('Angstrom')
    expect(foldDiacritics('Καλημέρα')).toBe('Καλημερα')
    expect(foldDiacritics('أهلاً')).toBe('اهلاً')
  })

  it('should fold Cyrillic diacritics', () => {
    expect(foldDiacritics('ёлка')).toBe('елка')
  })

  it('should not change ASCII text', () => {
    expect(foldDiacritics('Hello World 123')).toBe('Hello World 123')
  })

  it('should keep the length of ordinary precomposed text', () => {
    // Ordinary single-code-unit precomposed text keeps its length; consumers
    // such as getMatchedContent use foldText() starts/ends to map offsets back
    expect(foldDiacritics('Café à Paris')).toHaveLength('Café à Paris'.length)
    expect(foldDiacritics('hướng dẫn')).toHaveLength('hướng dẫn'.length)
    expect(foldDiacritics('中文内容')).toHaveLength('中文内容'.length)
  })

  it('should fold decomposed characters like their precomposed forms', () => {
    expect(foldDiacritics('Cafe\u0301')).toBe('Cafe')
    expect(foldDiacritics('Cafe\u0301s')).toBe('Cafes')
    expect(foldDiacritics('hướng'.normalize('NFD'))).toBe('huong')
    expect(foldDiacritics('Cafe\u0301')).toBe(foldDiacritics('Café'))
  })

  it('should keep characters that can not be folded', () => {
    // No decomposition (or a decomposition into multiple characters) means
    // that folding would change the length of the text
    expect(foldDiacritics('straße')).toBe('straße')
    expect(foldDiacritics('ﬁle')).toBe('ﬁle')
    expect(foldDiacritics('中文内容')).toBe('中文内容')
    expect(foldDiacritics('😀')).toBe('😀')
    expect(foldDiacritics('1️⃣')).toBe('1️⃣')
  })

  it('should preserve Japanese voiced and semi-voiced sound marks', () => {
    expect(foldDiacritics('ハクとバグの報告')).toBe('ハクとバグの報告')
    expect(foldDiacritics('ハンとパンの報告')).toBe('ハンとパンの報告')
    expect(foldDiacritics('はんだとぱんだ')).toBe('はんだとぱんだ')
    expect(foldDiacritics('て\u3099す')).toBe('です')
    expect(foldDiacritics('ハ\u309A')).toBe('パ')
  })

  it('should be idempotent', () => {
    for (const text of [
      'Café',
      'Cafe\u0301',
      'très',
      'straße',
      '中文内容',
      '',
    ] as const)
      expect(foldDiacritics(foldDiacritics(text))).toBe(foldDiacritics(text))
  })
})

describe(foldText, () => {
  it('should fold diacritics before lowercasing', () => {
    expect(foldText('İptal')).toStrictEqual({
      text: 'iptal',
      starts: [0, 1, 2, 3, 4],
      ends: [1, 2, 3, 4, 5],
    })
  })

  it('should map decomposed graphemes back to their original range', () => {
    expect(foldText('Cafe\u0301s')).toStrictEqual({
      text: 'cafes',
      starts: [0, 1, 2, 3, 5],
      ends: [1, 2, 3, 5, 6],
    })
  })

  it('should keep an empty text without offsets', () => {
    expect(foldText('')).toStrictEqual({ text: '', starts: [], ends: [] })
  })

  it('should preserve Japanese sound marks and their offsets', () => {
    expect(foldText('ハクとバグの報告')).toStrictEqual({
      text: 'ハクとバグの報告',
      starts: [0, 1, 2, 3, 4, 5, 6, 7],
      ends: [1, 2, 3, 4, 5, 6, 7, 8],
    })
  })
})
