import { describe, expect, it } from 'vitest'

import {
  INDEX_ID_SEPARATOR,
  createIndex,
  decodeIndex,
  encodeIndex,
  serializeIndex,
} from '../src/shared/index.js'
import type { SearchIndex, SearchIndexItem } from '../src/shared/index.js'
import { getSearchResults } from '../src/worker/utils/getSearchResults.js'
import { getSuggestions } from '../src/worker/utils/getSuggestions.js'

const items: SearchIndexItem[] = [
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
  // `alpha` only appears in the heading of the first one, while `bravo` only
  // appears in the content of both of them, and `charlie` appears in neither
  { id: '3', heading: 'Alpha heading', text: ['bravo content'] },
  { id: '4', heading: 'Alpha bravo', text: ['nothing here'] },
]

const createTestIndex = (lang = 'en'): SearchIndex => {
  const index = createIndex(lang)

  for (const item of items) index.add(item)

  return index
}

describe('createIndex and its search helpers', () => {
  it('should create a searchable index', () => {
    const index = createTestIndex()

    const results = getSearchResults('hello', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
  })

  it('should support CJK search', () => {
    const index = createTestIndex('zh-CN')

    const results = getSearchResults('中文', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('你好世界')
  })

  it('should search Turkish content containing `İ`', () => {
    const index = createIndex('tr-TR')

    index.add({ id: '0', heading: 'İptal işlemi', text: ['İptal edildi'] })

    for (const query of ['İptal', 'iptal']) {
      const results = getSearchResults(query, index)

      expect(results).toHaveLength(1)
      expect(results[0].title).toBe('İptal işlemi')
      expect(results[0].contents).toContainEqual({
        type: 'title',
        id: 0,
        display: [{ text: 'İptal işlemi', highlights: [0, 5] }],
      })
    }
  })

  it('should search and highlight decomposed Turkish content', () => {
    const heading = 'I\u0307ptal işlemi'
    const index = createIndex('tr-TR')

    index.add({ id: '0', heading, text: ['I\u0307ptal edildi'] })

    for (const query of ['İptal', 'iptal', 'i\u0307ptal']) {
      const results = getSearchResults(query, index)

      expect(results).toHaveLength(1)
      expect(results[0].title).toBe(heading)
      expect(results[0].contents).toContainEqual({
        type: 'title',
        id: 0,
        display: [{ text: heading, highlights: [0, 6] }],
      })
    }
  })

  it('should support prefix search', () => {
    const index = createTestIndex()

    const results = getSearchResults('hell', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
  })

  it('should require all query terms to match', () => {
    const index = createTestIndex()

    expect(getSearchResults('quick brown', index)).toHaveLength(1)
    expect(getSearchResults('quick nowhere', index)).toHaveLength(0)
  })

  it('should match a document whose terms are spread over its fields', () => {
    const index = createTestIndex()

    // `alpha` is a heading of both documents, while `bravo` is a content of
    // `3` and a heading of `4`
    expect(getSearchResults('alpha bravo', index)).toHaveLength(2)
    expect(getSearchResults('alpha charlie', index)).toHaveLength(0)
    expect(getSearchResults('bravo charlie', index)).toHaveLength(0)
  })

  it('should treat the last term as optional when suggesting', () => {
    const index = createTestIndex()

    // `charlie` matches nothing, so only the term before it is required
    expect(getSearchResults('alpha charlie', index)).toHaveLength(0)
    expect(
      getSearchResults('alpha charlie', index, { suggest: true }),
    ).toHaveLength(2)
  })

  it('should find a document that a common term ranks very low', () => {
    const index = createIndex('en')

    // `common` matches every document, while `rare` only matches the last one,
    // which is also the least relevant one for `common`
    for (let i = 0; i < 300; i += 1) {
      index.add({
        id: String(i),
        heading: `Document ${i}`,
        text: ['common word'],
      })
    }
    index.add({
      id: '300',
      heading: 'Rare document',
      text: ['common rare word'],
    })

    // The hits of a term are not truncated by `limit`, otherwise the document
    // would be dropped from the intersection
    const results = getSearchResults('common rare', index, { limit: 10 })

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Rare document')
  })

  it('should clamp a negative offset', () => {
    const index = createTestIndex()

    // A negative offset must be clamped instead of slicing the results from
    // their end
    expect(getSearchResults('vuepress', index, { offset: -1 })).toStrictEqual(
      getSearchResults('vuepress', index),
    )
  })

  it('should paginate a suggestion query', () => {
    const index = createIndex('en')

    for (let i = 0; i < 30; i += 1) {
      index.add({
        id: String(i),
        heading: `Document ${i}`,
        text: ['shared keyword'],
      })
    }

    // The optional term of a suggestion query must not bound the results,
    // otherwise an offset beyond its own limit would return nothing
    expect(
      getSearchResults('shared', index, {
        suggest: true,
        limit: 10,
        offset: 10,
      }),
    ).toHaveLength(10)
    expect(
      getSearchResults('shared', index, {
        suggest: true,
        limit: 10,
        offset: 10,
      }),
    ).toStrictEqual(
      getSearchResults('shared', index, { limit: 10, offset: 10 }),
    )
  })

  it('should not match the document id', () => {
    const index = createTestIndex()

    expect(getSearchResults('0', index)).toHaveLength(0)
  })

  it('should ignore the properties that are not indexed', () => {
    const index = createTestIndex()

    // The `id` field is not indexed by FlexSearch, and searching it would
    // throw instead of returning no result
    expect(() =>
      getSearchResults('hello', index, { properties: ['id'] }),
    ).not.toThrow()
    expect(
      getSearchResults('hello', index, { properties: ['id'] }),
    ).toHaveLength(0)
    // The other properties are still searched
    expect(
      getSearchResults('hello', index, { properties: ['id', 'heading'] }),
    ).toHaveLength(1)
  })

  it('should restrict the search to the given properties', () => {
    const index = createTestIndex()

    // `hello` only appears in the heading of the first document
    expect(
      getSearchResults('hello', index, { properties: ['text'] }),
    ).toHaveLength(0)
    expect(
      getSearchResults('hello', index, { properties: ['heading'] }),
    ).toHaveLength(1)
    expect(getSearchResults('hello', index, { properties: '*' })).toHaveLength(
      1,
    )
  })

  it('should only build matched items for the searched properties', () => {
    const index = createIndex('en')

    index.add({
      id: '0',
      heading: 'Hello world',
      text: ['Hello page content'],
    })
    index.add({
      id: `0${INDEX_ID_SEPARATOR}#install`,
      heading: 'Hello install',
      text: ['Hello section content'],
    })
    index.add({
      id: `0${INDEX_ID_SEPARATOR}@0`,
      customFields: ['author: Hello'],
    })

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

  it('should return a document once when several of its fields match', () => {
    const index = createTestIndex()

    const results = getSearchResults('vuepress', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('VuePress plugin')
  })

  it('should combine the matches of the fields', () => {
    const index = createTestIndex()

    // `bravo` is a heading of `4` and a content of `3`, while `alpha` is a
    // heading of both of them
    expect(getSearchResults('bravo', index)).toHaveLength(2)
  })

  it('should apply limit and offset to the merged results', () => {
    const index = createIndex('en')

    for (let i = 0; i < 3; i += 1) {
      // The term matches both the heading and the content of every document
      index.add({
        id: String(i),
        heading: 'shared keyword',
        text: ['shared keyword'],
      })
    }

    expect(getSearchResults('shared', index)).toHaveLength(3)
    expect(getSearchResults('shared', index, { limit: 2 })).toHaveLength(2)
    expect(
      getSearchResults('shared', index, { limit: 1, offset: 1 }),
    ).toHaveLength(1)
    expect(getSearchResults('shared', index, { offset: 3 })).toHaveLength(0)
  })

  it('should suggest tokens extending the query', () => {
    const index = createTestIndex()

    expect(getSuggestions('vuep', index)).toContain('VuePress')
    expect(getSuggestions('nowhere', index)).toHaveLength(0)
  })

  it('should preserve the prefix of a multi-word query', () => {
    const index = createTestIndex()

    const suggestions = getSuggestions('VuePress plu', index)

    expect(suggestions).toContain('VuePress plugin')
    expect(suggestions).not.toContain('plugin')
    expect(
      suggestions.every((suggestion) => suggestion.startsWith('VuePress ')),
    ).toBe(true)
  })

  it('should deduplicate suggestions that only differ by case', () => {
    const index = createIndex('en')

    index.add({
      id: '0',
      heading: 'Plugin guide',
      text: ['plugin details'],
    })

    expect(getSuggestions('plu', index)).toStrictEqual(['Plugin'])
  })

  it('should only collect suggestion tokens from the searched properties', () => {
    const index = createIndex('en')

    index.add({
      id: '0',
      heading: 'Alpha heading',
      text: ['Alphabet text'],
      customFields: ['Alpine custom'],
    })

    expect(getSuggestions('alp', index, { properties: '*' })).toStrictEqual([
      'Alpha',
      'Alphabet',
      'Alpine',
    ])
    expect(
      getSuggestions('alp', index, { properties: ['heading'] }),
    ).toStrictEqual(['Alpha'])
    expect(
      getSuggestions('alp', index, { properties: ['text'] }),
    ).toStrictEqual(['Alphabet'])
    expect(
      getSuggestions('alp', index, { properties: ['customFields'] }),
    ).toStrictEqual(['Alpine'])
  })

  it('should preserve a prefix whose lowercase changes length', () => {
    const index = createIndex('tr-TR')

    index.add({ id: '0', heading: 'İstanbul plugin' })

    expect(getSuggestions('İstanbul plu', index)).toStrictEqual([
      'İstanbul plugin',
    ])
  })

  it('should preserve spacing before the final token', () => {
    const index = createTestIndex()

    expect(getSuggestions('  VuePress   plu  ', index)).toStrictEqual([
      '  VuePress   plugin',
    ])
  })

  it('should preserve diacritics before the final token', () => {
    const index = createIndex('fr-FR')

    index.add({ id: '0', heading: 'Café plugin' })

    expect(getSuggestions('Café plu', index)).toStrictEqual(['Café plugin'])
  })

  it('should preserve punctuation before the final token', () => {
    const index = createIndex('en')

    index.add({ id: '0', heading: 'VuePress/plugin' })

    expect(getSuggestions('VuePress/plu', index)).toStrictEqual([
      'VuePress/plugin',
    ])
  })

  it('should preserve CJK text before the final token', () => {
    const index = createIndex('zh-CN')

    index.add({ id: '0', heading: 'İstanbul 你好世界' })

    expect(getSuggestions('İstanbul 你好世', index)).toStrictEqual([
      'İstanbul 你好世界',
    ])
  })

  it('should match Turkish dotted capital I', () => {
    const index = createIndex('tr-TR')

    index.add({ id: '0', heading: 'İptal İşlemi' })

    expect(getSearchResults('iptal', index)).toHaveLength(1)
  })

  it('should match decomposed words like precomposed ones', () => {
    const index = createIndex('fr-FR')

    index.add({ id: '0', heading: 'Cafe\u0301s' })
    index.add({ id: '1', heading: 'Cafés' })

    expect(getSearchResults('cafes', index)).toHaveLength(2)
  })

  it('should preserve the original Turkish token of suggestions', () => {
    const index = createIndex('tr-TR')

    index.add({ id: '0', heading: 'Go İptal now' })

    expect(getSuggestions('i', index)).toContain('İptal')
  })

  it('should preserve the original decomposed token of suggestions', () => {
    const index = createIndex('fr-FR')

    index.add({ id: '0', heading: 'Cafe\u0301stic chaud' })

    expect(getSuggestions('cafés', index)).toContain('Cafe\u0301stic')
  })

  it('should roundtrip through serialization', () => {
    const index = createTestIndex()
    const serialized = serializeIndex(index)
    const restored = createIndex(serialized.lang, serialized.chunks)

    const results = getSearchResults('vuepress', restored)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('VuePress plugin')
  })

  it('should roundtrip through an encoded index', () => {
    const index = createTestIndex()
    const encoded = encodeIndex(index)
    const restored = decodeIndex(encoded)

    const results = getSearchResults('vuepress', restored)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('VuePress plugin')

    // Compression should shrink the payload
    const raw = JSON.stringify(serializeIndex(index))

    expect(encoded.length).toBeLessThan(raw.length)
  })

  it('should keep the language of the index in its payload', () => {
    const index = createTestIndex('zh-CN')

    // The tokenizer can not be serialized, so the language has to travel with
    // the index for it to be tokenized the same way once restored
    expect(serializeIndex(index).lang).toBe('zh-CN')
  })

  it('should search a CJK index after a serialization roundtrip', () => {
    const restored = decodeIndex(encodeIndex(createTestIndex('zh-CN')))

    const results = getSearchResults('中文', restored)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('你好世界')
  })
})
