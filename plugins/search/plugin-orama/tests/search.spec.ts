import { describe, expect, it } from 'vitest'

import {
  INDEX_ID_SEPARATOR,
  createIndex,
  decodeIndex,
  encodeIndex,
  serializeIndex,
} from '../src/shared/index.js'
import type { IndexItemDocument } from '../src/shared/index.js'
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
