import { describe, expect, it, vi } from 'vitest'

import { getReadingTime, getWordNumber } from '../../src/node/getReadingTime.js'

describe('words test', () => {
  describe('should handle english', () => {
    it('should count words', () => {
      expect(
        getWordNumber('\n Mr.Hope is handsome, and he is a great man.'),
      ).toBe(9)
    })

    it('should ignore marks', () => {
      expect(
        getWordNumber(
          '\n Mr.Hope ! is #$%^&* handsome, and %^&* he is a great man.',
        ),
      ).toBe(9)
    })
  })

  describe('should handle chinese', () => {
    it('should count words', () => {
      expect(getWordNumber('春眠不觉晓，处处闻啼鸟。')).toBe(10)
    })

    it('should ignore marks', () => {
      expect(getWordNumber('春眠^&*(不觉晓，处处闻!#$%啼鸟。')).toBe(10)
    })
  })

  describe('should handle russian', () => {
    it('should count words', () => {
      expect(
        getWordNumber('Для меня очень странно было услышать эту причину.'),
      ).toBe(8)
    })

    it('should ignore marks', () => {
      expect(
        getWordNumber(
          'Для меня очень **странно** [было][] услышать эту причину.',
        ),
      ).toBe(8)
    })
  })

  describe('should handle japanese', () => {
    it('should count kanji and kana', () => {
      expect(getWordNumber('吾輩は猫である。名前はまだ無い。')).toBe(14)
      expect(getWordNumber('日本語のテストです。')).toBe(9)
    })

    it('should count katakana with prolonged sound marks', () => {
      expect(getWordNumber('コーヒーとケーキ')).toBe(8)
    })

    it('should ignore marks', () => {
      expect(getWordNumber('日本語^&*(のテストです。')).toBe(9)
    })
  })

  describe('should handle korean', () => {
    it('should count words separated by whitespace', () => {
      expect(getWordNumber('아버지가 방에 들어가신다.')).toBe(3)
    })

    it('should ignore marks', () => {
      expect(getWordNumber('안녕하세요, 세계!')).toBe(2)
    })

    it('should count korean words mixed with english', () => {
      expect(getWordNumber('VuePress는 정말 좋습니다!')).toBe(3)
    })
  })

  describe('should handle vietnamese', () => {
    it('should count precomposed words', () => {
      expect(getWordNumber('Tiếng Việt rất đẹp.')).toBe(4)
    })

    it('should count decomposed words', () => {
      expect(getWordNumber('Tiếng Việt rất đẹp.'.normalize('NFD'))).toBe(4)
    })
  })

  describe('should handle fullwidth characters', () => {
    it('should count fullwidth letters and digits', () => {
      expect(getWordNumber('Ｈｅｌｌｏ　ｗｏｒｌｄ！１２３')).toBe(3)
    })
  })

  describe('should handle cjk extensions', () => {
    it('should count extension A characters', () => {
      expect(getWordNumber('㐀㐁㐂')).toBe(3)
    })

    it('should count extension B characters', () => {
      expect(getWordNumber('𠀀𠀁𠀂')).toBe(3)
    })

    it('should count compatibility ideographs and iteration marks', () => {
      expect(getWordNumber('豈更々〇')).toBe(4)
    })
  })

  describe('should handle complex scripts', () => {
    it('should segment thai words', () => {
      expect(getWordNumber('ภาษาไทย')).toBe(2)
    })

    it('should count thai mixed with english', () => {
      expect(getWordNumber('ภาษาไทย English')).toBe(3)
    })

    it('should count thai mixed with chinese', () => {
      expect(getWordNumber('ภาษาไทย 中文')).toBe(4)
    })

    it('should ignore punctuation between thai and english', () => {
      expect(getWordNumber('ภาษาไทย: English')).toBe(3)
    })
  })

  describe('should handle urls and emails', () => {
    it('should keep urls in one piece', () => {
      expect(getWordNumber('Visit https://example.com now')).toBe(3)
    })

    it('should keep emails in one piece', () => {
      expect(getWordNumber('Contact foo@example.com')).toBe(2)
    })
  })

  describe('should handle mixed content', () => {
    it('should count words', () => {
      expect(
        getWordNumber(
          '  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.',
        ),
      ).toBe(19)
    })

    it('should ignore marks', () => {
      expect(
        getWordNumber(
          '春眠^&*(不觉晓，处处闻!#$%啼鸟。\n Mr.Hope ! is #$%^&* handsome, and %^&* he is a great man.',
        ),
      ).toBe(19)
    })
  })
})

describe('reading Time Test', () => {
  it('reading Time', () => {
    expect(
      getReadingTime(
        '\n Mr.Hope ! is #$%^&* handsome, and %^&* he is a great man.',
      ),
    ).toStrictEqual({
      minutes: 0.03,
      words: 9,
    })

    expect(getReadingTime('春眠^&*(不觉晓，处处闻!#$%啼鸟。')).toStrictEqual({
      minutes: 0.03,
      words: 10,
    })

    expect(getReadingTime('吾輩は猫である。名前はまだ無い。')).toStrictEqual({
      minutes: 0.05,
      words: 14,
    })

    expect(getReadingTime('아버지가 방에 들어가신다.')).toStrictEqual({
      minutes: 0.01,
      words: 3,
    })

    expect(getReadingTime('Tiếng Việt rất đẹp.')).toStrictEqual({
      minutes: 0.01,
      words: 4,
    })

    expect(getReadingTime('ภาษาไทย')).toStrictEqual({
      minutes: 0.01,
      words: 2,
    })

    expect(
      getReadingTime(
        '  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.',
      ),
    ).toStrictEqual({
      minutes: 0.06,
      words: 19,
    })

    expect(
      getReadingTime(
        '\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.\n  春眠不觉晓，处处闻啼鸟。\n   Mr.Hope is handsome, and he is a great man.',
      ),
    ).toStrictEqual({
      minutes: 0.44,
      words: 133,
    })
  })

  it('should fall back to the default speed for non-positive speeds', () => {
    expect(getReadingTime('one two three', 0).minutes).toBe(0.01)
    expect(getReadingTime('one two three', -300).minutes).toBe(0.01)
    expect(getReadingTime('one two three', Number.NaN).minutes).toBe(0.01)
  })
})

describe('without Intl.Segmenter', () => {
  it('should fall back to whitespace segmentation', async () => {
    const { Segmenter } = Intl

    Reflect.deleteProperty(Intl, 'Segmenter')
    vi.resetModules()

    try {
      const { getWordNumber: getWordNumberFallback } =
        await import('../../src/node/getReadingTime.js')

      expect(getWordNumberFallback('ภาษา ไทย')).toBe(2)
      expect(getWordNumberFallback('ภาษาไทย English')).toBe(2)
    } finally {
      Object.defineProperty(Intl, 'Segmenter', {
        configurable: true,
        value: Segmenter,
        writable: true,
      })
      vi.resetModules()
    }
  })
})
