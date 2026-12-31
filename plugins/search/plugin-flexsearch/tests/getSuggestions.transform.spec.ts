import { Document } from 'flexsearch'
import { describe, expect, it, vi } from 'vitest'

import type {
  SearchIndex,
  SearchIndexItem,
  SearchTokenizer,
} from '../src/shared/index.js'
import { INDEX_FIELDS, createTokenizer } from '../src/shared/index.js'
import { getSuggestions } from '../src/worker/utils/getSuggestions.js'

const { getIndexTokenizerMock } = vi.hoisted(() => ({
  getIndexTokenizerMock:
    vi.fn<(index: SearchIndex) => SearchTokenizer | undefined>(),
}))

vi.mock(import('../src/shared/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getIndexTokenizer: (index: SearchIndex): SearchTokenizer =>
      getIndexTokenizerMock(index) ?? actual.getIndexTokenizer(index),
  }
})

const createTransformedTokenizer = (): SearchTokenizer => {
  const baseTokenizer = createTokenizer('de-DE')

  return (text: string): string[] => [
    ...new Set(baseTokenizer(text).map((token) => token.replaceAll('ß', 's'))),
  ]
}

const createTransformedIndex = (
  tokenizer: SearchTokenizer,
  document: SearchIndexItem,
): SearchIndex => {
  const index = new Document<SearchIndexItem>({
    document: {
      id: 'id',
      index: [...INDEX_FIELDS],
      store: true,
    },
    tokenize: 'forward',
    encode: tokenizer,
  })

  index.add(document)

  return index
}

describe(getSuggestions, () => {
  it('should preserve the prefix for a transformed token', () => {
    const tokenizer = createTransformedTokenizer()
    const index = createTransformedIndex(tokenizer, {
      id: '0',
      heading: 'VuePress/Straßen',
    })

    getIndexTokenizerMock.mockReset()
    getIndexTokenizerMock.mockReturnValue(tokenizer)

    expect(getSuggestions('  VuePress/Straße  ', index)).toStrictEqual([
      '  VuePress/strasen',
    ])
  })

  it('should preserve the prefix for a repeated transformed token', () => {
    const tokenizer = createTransformedTokenizer()
    const index = createTransformedIndex(tokenizer, {
      id: '0',
      heading: 'Straßen',
    })

    getIndexTokenizerMock.mockReset()
    getIndexTokenizerMock.mockReturnValue(tokenizer)

    expect(getSuggestions('strase straße', index)).toStrictEqual([
      'strase strasen',
    ])
  })
})
