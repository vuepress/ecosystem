import { describe, expect, it } from 'vitest'

import {
  INDEX_ID_SEPARATOR,
  createIndex,
  createWordTokenizer,
  decodeIndex,
  encodeIndex,
  serializeIndex,
} from '../src/shared/index.js'
import type {
  IndexItemDocument,
  SearchableProperty,
} from '../src/shared/index.js'
import { getSearchResults } from '../src/worker/utils/getSearchResults.js'
import { getSuggestions } from '../src/worker/utils/getSuggestions.js'

const docs: IndexItemDocument[] = [
  {
    id: '0',
    heading: 'Hello world',
    text: ['The quick brown fox jumps over the lazy dog'],
  },
  {
    id: `0${INDEX_ID_SEPARATOR}#section1`,
    heading: 'Installation guide',
    text: ['Step by step instructions'],
  },
  { id: `0${INDEX_ID_SEPARATOR}@0`, customFields: ['author: mr-hope'] },
  { id: '1', heading: '你好世界', text: ['这是一段中文内容，用于测试搜索'] },
  {
    id: '2',
    heading: 'VuePress plugin',
    text: ['Search plugin for VuePress'],
    customFields: ['tag: search'],
  },
]

const createTransformedIndex = (): ReturnType<typeof createIndex> => {
  const tokenizeWord = createWordTokenizer('de-DE')

  return createIndex('de', undefined, {
    tokenizer: () => ({
      language: 'de',
      normalizationCache: new Map<string, string>(),
      tokenize: (raw: string) => [
        ...new Set(
          tokenizeWord(raw).map((token) => token.replaceAll('ß', 's')),
        ),
      ],
    }),
  })
}

describe('createIndex and serializeIndex', () => {
  it('should create a searchable index', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const results = getSearchResults('hello', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
  })

  it('should support CJK search', async () => {
    const index = createIndex('zh-CN')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const results = getSearchResults('中文', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('你好世界')
  })

  it('should support prefix search', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const results = getSearchResults('hell', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
  })

  it('should roundtrip through serialization', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const serialized = serializeIndex(index)
    const restored = createIndex(serialized.lang, serialized.data)

    const results = getSearchResults('vuepress', restored)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('VuePress plugin')
  })

  it('should roundtrip through encoded index', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const encoded = encodeIndex(index)
    const restored = decodeIndex(encoded)

    const results = getSearchResults('vuepress', restored)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('VuePress plugin')

    // Compression should shrink the payload
    const raw = JSON.stringify(serializeIndex(index))

    expect(encoded.length).toBeLessThan(raw.length)
  })

  it('should not match the document id', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    // Searching a digit should not match documents through the `id` field
    const results = getSearchResults('0', index)

    expect(results).toHaveLength(0)
  })

  it('should require all query terms to match', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    // Only the document containing both terms should match
    const results = getSearchResults('quick brown', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
  })

  it('should only build matched items for the searched properties', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [
      {
        id: '0',
        heading: 'Hello world',
        text: ['Hello page content'],
      },
      {
        id: `0${INDEX_ID_SEPARATOR}#install`,
        heading: 'Hello install',
        text: ['Hello section content'],
      },
      {
        id: `0${INDEX_ID_SEPARATOR}@0`,
        customFields: ['author: Hello'],
      },
    ])

    const headingResults = getSearchResults('hello', index, {
      properties: ['heading'],
    })

    expect(headingResults).toHaveLength(1)
    expect(headingResults[0].title).toBe('Hello world')
    expect(
      headingResults[0].contents.map(({ type }) => type).sort(),
    ).toStrictEqual(['heading', 'title'])

    const textResults = getSearchResults('hello', index, {
      properties: ['text'],
    })

    expect(textResults).toHaveLength(1)
    expect(textResults[0].title).toBe('Hello world')
    expect(textResults[0].contents.map(({ type }) => type)).toStrictEqual([
      'text',
      'text',
    ])

    const customFieldResults = getSearchResults('hello', index, {
      properties: ['customFields'],
    })

    expect(customFieldResults).toStrictEqual([
      {
        title: 'Hello world',
        contents: [
          {
            type: 'customField',
            id: 0,
            index: '0',
            display: [{ text: 'author: Hello', highlights: [8, 13] }],
          },
        ],
      },
    ])
  })
})

describe(getSuggestions, () => {
  it('should suggest extensions of the query', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const suggestions = getSuggestions('vue', index)

    expect(suggestions).toContain('VuePress')
  })

  it('should preserve the original case of suggestions', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const suggestions = getSuggestions('vue', index)

    expect(suggestions).toContain('VuePress')
  })

  it('should preserve the prefix of a multi-word query', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    const suggestions = getSuggestions('VuePress plu', index)

    expect(suggestions).toContain('VuePress plugin')
    expect(suggestions).not.toContain('plugin')
    expect(
      suggestions.every((suggestion) => suggestion.startsWith('VuePress ')),
    ).toBe(true)
  })

  it('should deduplicate suggestions that only differ by case', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [
      { id: '0', heading: 'Plugin guide', text: ['plugin details'] },
    ])

    expect(getSuggestions('plu', index)).toStrictEqual(['Plugin'])
  })

  it('should ignore limit and offset of the search options', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, docs)

    expect(
      getSuggestions('vue', index, { limit: 1, offset: 10 }),
    ).toStrictEqual(getSuggestions('vue', index))
    expect(getSuggestions('vue', index, { limit: 1, offset: 10 })).toContain(
      'VuePress',
    )
  })

  it('should ignore the sort of the search options', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [
      { id: '0', heading: 'Alpha alpaca' },
      { id: '1', heading: 'Alpha alpine' },
    ])

    const suggestions = getSuggestions('al', index)

    expect(suggestions).toStrictEqual(['Alpha', 'alpaca', 'alpine'])
    expect(
      getSuggestions('al', index, {
        sortBy: { property: 'heading', order: 'DESC' },
      }),
    ).toStrictEqual(suggestions)
  })

  it('should only collect suggestion tokens from the searched properties', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')
    const { search } = await import('@orama/orama')

    await insertMultiple(index, [
      {
        id: '0',
        heading: 'Alpha heading',
        text: ['Alphabet text'],
        customFields: ['Alpine custom'],
      },
    ])

    const suggestionsOf = (properties: SearchableProperty[]): string[] => {
      const results = search(index, {
        term: 'alp',
        threshold: 0,
        limit: 10,
        properties,
      }) as { hits: unknown[] }

      // Ensure the query matches at least one document in the searched properties
      expect(results.hits.length).toBeGreaterThan(0)

      return getSuggestions('alp', index, { properties })
    }

    const allSuggestions = getSuggestions('alp', index, { properties: '*' })

    expect(allSuggestions).toStrictEqual(['Alpha', 'Alphabet', 'Alpine'])
    expect(suggestionsOf(['heading'])).toStrictEqual(['Alpha'])
    expect(suggestionsOf(['text'])).toStrictEqual(['Alphabet'])
    expect(suggestionsOf(['customFields'])).toStrictEqual(['Alpine'])
  })

  it('should preserve a prefix whose lowercase changes length', async () => {
    const index = createIndex('tr')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'İstanbul plugin' }])

    expect(getSuggestions('İstanbul plu', index)).toStrictEqual([
      'İstanbul plugin',
    ])
  })

  it('should preserve the prefix for a transformed token', async () => {
    const index = createTransformedIndex()
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'VuePress/Straßen' }])

    expect(getSuggestions('  VuePress/Straße  ', index)).toStrictEqual([
      '  VuePress/strasen',
    ])
  })

  it('should preserve the prefix for a repeated transformed token', async () => {
    const index = createTransformedIndex()
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'Straßen' }])

    expect(getSuggestions('strase straße', index)).toStrictEqual([
      'strase strasen',
    ])
  })

  it('should preserve spacing before the final token', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'VuePress plugin' }])

    expect(getSuggestions('  VuePress   plu  ', index)).toStrictEqual([
      '  VuePress   plugin',
    ])
  })

  it('should preserve diacritics before the final token', async () => {
    const index = createIndex('fr')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'Café plugin' }])

    expect(getSuggestions('Café plu', index)).toStrictEqual(['Café plugin'])
  })

  it('should preserve punctuation before the final token', async () => {
    const index = createIndex('en')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'VuePress/plugin' }])

    expect(getSuggestions('VuePress/plu', index)).toStrictEqual([
      'VuePress/plugin',
    ])
  })

  it('should preserve CJK text before the final token', async () => {
    const index = createIndex('zh-CN')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'İstanbul 你好世界' }])

    expect(getSuggestions('İstanbul 你好世', index)).toStrictEqual([
      'İstanbul 你好世界',
    ])
  })

  it('should preserve decomposed tokens in suggestions', async () => {
    const index = createIndex('fr-FR')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'Cafe\u0301s chaud' }])

    // The shared segmenter keeps the whole word instead of splitting at the
    // combining mark.
    expect(getSuggestions('caf', index)).toContain('Cafe\u0301s')
  })

  it('should preserve Turkish dotted capital I in suggestions', async () => {
    // `vi-VN` uses the `Intl.Segmenter` tokenizer, which keeps the whole word
    const index = createIndex('vi-VN')
    const { insertMultiple } = await import('@orama/orama')

    await insertMultiple(index, [{ id: '0', heading: 'Go İptal now' }])

    expect(getSuggestions('ip', index)).toContain('İptal')
  })
})
