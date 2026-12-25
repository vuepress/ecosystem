// oxlint-disable vitest/max-expects
import { describe, expect, it, vi } from 'vitest'

import { getMatchedContent } from '../src/shared/getMatchedContent.js'

const LONG =
  "The apple is red, and it's veeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeery delicious. The banana is yellow, and it's veeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeery delicious"

describe(getMatchedContent, () => {
  it('should match content', () => {
    expect(getMatchedContent('a b c d', 'a')).toStrictEqual({
      text: 'a b c d',
      highlights: [0, 1],
    })
    expect(getMatchedContent('a b c d', 'b')).toStrictEqual({
      text: 'a b c d',
      highlights: [2, 3],
    })
    expect(getMatchedContent('apple banana cherry', 'banana')).toStrictEqual({
      text: 'apple banana cherry',
      highlights: [6, 12],
    })
  })

  it('should preserve the original case of the content', () => {
    expect(getMatchedContent('Hello World', 'hello')).toStrictEqual({
      text: 'Hello World',
      highlights: [0, 5],
    })
    expect(getMatchedContent('The Quick Brown Fox', 'quick')).toStrictEqual({
      text: 'The Quick Brown Fox',
      highlights: [4, 9],
    })
    expect(getMatchedContent('VuePress Search Plugin', 'search')).toStrictEqual(
      {
        text: 'VuePress Search Plugin',
        highlights: [9, 15],
      },
    )
  })

  it('should fold before lowercasing Turkish `İ` without shifting offsets', () => {
    expect(getMatchedContent('İptal', 'iptal')).toStrictEqual({
      text: 'İptal',
      highlights: [0, 5],
    })
    expect(getMatchedContent('İptal', 'i\u0307ptal')).toStrictEqual({
      text: 'İptal',
      highlights: [0, 5],
    })
    expect(getMatchedContent('İki İşlem a b', 'a')).toStrictEqual({
      text: 'İki İşlem a b',
      highlights: [10, 11],
    })
  })

  it('should return null if no content is matched', () => {
    expect(getMatchedContent('b c d', 'a')).toBeNull()
  })

  it('should return null for an empty or whitespace-only query', () => {
    expect(getMatchedContent('a b c', '')).toBeNull()
    expect(getMatchedContent('a b c', ' \t\n ')).toBeNull()
  })

  it('should match content multiple times', () => {
    expect(getMatchedContent('a b c d c b a', 'b')).toStrictEqual({
      text: 'a b c d c b a',
      highlights: [2, 3, 10, 11],
    })
  })

  it('should cut off long content', () => {
    expect(
      getMatchedContent(
        "The apple is red, and it's veeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeery delicious",
        'apple',
      ),
    ).toStrictEqual({
      text: "… The apple is red, and it's ve …",
      highlights: [6, 11],
    })

    expect(getMatchedContent(LONG, 'is')).toStrictEqual({
      text: "… The apple is red, and it's veeee …",
      highlights: [12, 14],
    })

    expect(getMatchedContent(LONG, 'The')).toStrictEqual({
      text: 'The apple is red, and i …',
      highlights: [0, 3],
    })

    expect(getMatchedContent(LONG, 'delicious')).toStrictEqual({
      text: '… eeeeeeeeeeeeeeeeery delicious. The banana is yell …',
      highlights: [22, 31],
    })

    // The single characters below are expanded to the words they belong to
    expect(getMatchedContent(LONG, 'T')).toStrictEqual({
      text: "The apple is red, and it's veeeeeeeeeeeeeeeeee …",
      highlights: [0, 3, 22, 26],
    })

    expect(getMatchedContent(LONG, 'h')).toStrictEqual({
      text: 'The apple is red, and i …',
      highlights: [0, 3],
    })

    expect(getMatchedContent(LONG, 'Th')).toStrictEqual({
      text: 'The apple is red, and i …',
      highlights: [0, 3],
    })

    expect(getMatchedContent(LONG, 'e')).toStrictEqual({
      text: "The apple is red, and it's veeeeeeee …",
      highlights: [0, 3, 4, 9, 13, 16],
    })

    expect(getMatchedContent(LONG, 's')).toStrictEqual({
      text: "… The apple is red, and it's veeeeeeeeeeeeeeeeee …",
      highlights: [12, 14, 24, 28],
    })

    expect(getMatchedContent(LONG, 'u')).toStrictEqual({
      text: '… eeeeeeeeeeeeeeeeery delicious. The banana is yell …',
      highlights: [22, 31],
    })

    expect(getMatchedContent(LONG, 'us')).toStrictEqual({
      text: '… eeeeeeeeeeeeeeeeery delicious. The banana is yell …',
      highlights: [22, 31],
    })
  })
})

describe('whole word highlighting', () => {
  it('should expand a prefix match to the whole word', () => {
    // A query is matched as a prefix, so highlighting only the matched part
    // would cut the word in the middle
    expect(getMatchedContent('The Quick Brown Fox', 'quic')).toStrictEqual({
      text: 'The Quick Brown Fox',
      highlights: [4, 9],
    })
    expect(getMatchedContent('The Quick Brown Fox', 'q')).toStrictEqual({
      text: 'The Quick Brown Fox',
      highlights: [4, 9],
    })
  })

  it('should expand a match in the middle of a word', () => {
    expect(getMatchedContent('catalog category', 'log')).toStrictEqual({
      text: 'catalog category',
      highlights: [0, 7],
    })
  })

  it('should expand every match of a query', () => {
    expect(getMatchedContent('catalog category', 'cat')).toStrictEqual({
      text: 'catalog category',
      highlights: [0, 7, 8, 16],
    })
  })

  it('should keep the apostrophes of a word', () => {
    expect(getMatchedContent("don't stop", 'don')).toStrictEqual({
      text: "don't stop",
      highlights: [0, 5],
    })
  })

  it('should not expand through a hyphen', () => {
    // Hyphens are not part of a word, so `e-mail` is two words
    expect(getMatchedContent('e-mail address', 'mail')).toStrictEqual({
      text: 'e-mail address',
      highlights: [2, 6],
    })
  })

  it('should not expand a Chinese word to its neighbours', () => {
    // Expanding through the word characters would swallow the whole sentence,
    // so the words have to be found by segmentation
    expect(getMatchedContent('上海交通大学', '上海')).toStrictEqual({
      text: '上海交通大学',
      highlights: [0, 2],
    })
    expect(getMatchedContent('上海交通大学', '交通')).toStrictEqual({
      text: '上海交通大学',
      highlights: [2, 4],
    })
    expect(getMatchedContent('这是一个中文的测试', '中文')).toStrictEqual({
      text: '这是一个中文的测试',
      highlights: [4, 6],
    })
  })

  it('should merge the matches that expand to the same word', () => {
    // `cat` and `catalog` both match `catalog`, and expanding them makes them
    // overlap, which would highlight the word twice
    expect(getMatchedContent('catalog', 'cat')).toStrictEqual({
      text: 'catalog',
      highlights: [0, 7],
    })
  })

  it('should not expand a match spanning several words', () => {
    expect(getMatchedContent('foo bar baz', 'foo bar')).toStrictEqual({
      text: 'foo bar baz',
      highlights: [0, 7],
    })
  })
})

describe('unicode case folding and normalization', () => {
  it('should keep highlight offsets after Turkish dotted capital I', () => {
    expect(getMatchedContent('İki İşlem a b', 'a')).toStrictEqual({
      text: 'İki İşlem a b',
      highlights: [10, 11],
    })
    expect(getMatchedContent('İptal', 'iptal')).toStrictEqual({
      text: 'İptal',
      highlights: [0, 5],
    })
    expect(getMatchedContent('İstanbul ve İzmir', 'izmir')).toStrictEqual({
      text: 'İstanbul ve İzmir',
      highlights: [12, 17],
    })
  })

  it('should match decomposed and precomposed text equivalently', () => {
    expect(getMatchedContent('Cafe\u0301s chaud', 'cafes')).toStrictEqual({
      text: 'Cafe\u0301s chaud',
      highlights: [0, 6],
    })
    expect(getMatchedContent('Cafés chaud', 'cafe\u0301s')).toStrictEqual({
      text: 'Cafés chaud',
      highlights: [0, 5],
    })
  })

  it('should keep highlight offsets after decomposed characters', () => {
    expect(getMatchedContent('Cafe\u0301 et thé', 'the')).toStrictEqual({
      text: 'Cafe\u0301 et thé',
      highlights: [9, 12],
    })
  })

  it('should highlight decomposed Turkish content for all query forms', () => {
    const content = 'I\u0307ptal işlemi'

    for (const query of ['İptal', 'iptal', 'i\u0307ptal']) {
      expect(getMatchedContent(content, query)).toStrictEqual({
        text: content,
        highlights: [0, 6],
      })
    }
  })

  it('should expand a mid-word match in decomposed `très` to its original range', () => {
    expect(getMatchedContent('un tre\u0300s chaud', 'rès')).toStrictEqual({
      text: 'un tre\u0300s chaud',
      highlights: [3, 8],
    })
  })

  it('should preserve Japanese voiced sound marks in highlights', () => {
    expect(getMatchedContent('ハクとバグの報告', 'バグ')).toStrictEqual({
      text: 'ハクとバグの報告',
      highlights: [3, 5],
    })
  })

  it('should preserve Japanese semi-voiced sound marks in highlights', () => {
    expect(getMatchedContent('ハンとパンの報告', 'パン')).toStrictEqual({
      text: 'ハンとパンの報告',
      highlights: [3, 5],
    })
    expect(getMatchedContent('はんだとぱんだの報告', 'ぱんだ')).toStrictEqual({
      text: 'はんだとぱんだの報告',
      highlights: [4, 7],
    })
  })
})

interface SegmentsPrototype {
  containing?: (index: number) => Intl.SegmentData | undefined
}

// `Segments.containing` lives on the prototype of the object returned by
// `segment()`, not on the segmenter itself
const segmentsPrototype = Object.getPrototypeOf(
  new Intl.Segmenter().segment(''),
) as SegmentsPrototype

describe('segments.containing support', () => {
  it('should use segments.containing to expand word matches', () => {
    const containing = vi.spyOn(
      segmentsPrototype as Required<SegmentsPrototype>,
      'containing',
    )

    try {
      expect(getMatchedContent('The Quick Brown Fox', 'quic')).toStrictEqual({
        text: 'The Quick Brown Fox',
        highlights: [4, 9],
      })
      expect(containing).toHaveBeenCalledWith(4)
    } finally {
      containing.mockRestore()
      vi.resetModules()
    }
  })

  it('should not expand a match inside a non-word segment', () => {
    expect(getMatchedContent('a -- b', '--')).toStrictEqual({
      text: 'a -- b',
      highlights: [2, 4],
    })
  })

  it('should expand a match inside a multi-code-unit non-word segment', () => {
    expect(getMatchedContent('👨‍👩‍👧‍👦 x', '👨')).toStrictEqual({
      text: '👨‍👩‍👧‍👦 x',
      highlights: [0, 11],
    })
  })

  it('should fall back when segments.containing is missing', async () => {
    const originalContaining = segmentsPrototype.containing

    Object.defineProperty(segmentsPrototype, 'containing', {
      configurable: true,
      value: undefined,
      writable: true,
    })
    vi.resetModules()

    try {
      const { getMatchedContent: getMatchedContentWithoutContaining } =
        await import('../src/shared/getMatchedContent.js')

      expect(
        getMatchedContentWithoutContaining('The Quick Brown Fox', 'quic'),
      ).toStrictEqual({
        text: 'The Quick Brown Fox',
        highlights: [4, 9],
      })
      expect(
        getMatchedContentWithoutContaining('上海交通大学', '上海'),
      ).toStrictEqual({
        text: '上海交通大学',
        highlights: [0, 2],
      })
      expect(
        getMatchedContentWithoutContaining('foo bar baz', 'foo bar'),
      ).toStrictEqual({
        text: 'foo bar baz',
        highlights: [0, 7],
      })
    } finally {
      segmentsPrototype.containing = originalContaining
      vi.resetModules()
    }
  })
})
