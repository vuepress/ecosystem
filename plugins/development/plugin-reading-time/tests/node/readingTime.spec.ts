import { describe, expect, it } from 'vitest'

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
})
