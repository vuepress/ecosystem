import { insertMultiple } from '@orama/orama'
import { describe, expect, it } from 'vitest'

import { createIndex, createTokenizer } from '../src/shared/index.js'
import type { IndexItem, SearchIndex } from '../src/shared/index.js'
import { getSearchResults } from '../src/worker/utils/getSearchResults.js'

const createSearchableIndex = async (
  language: string,
  docs: IndexItem[],
): Promise<SearchIndex> => {
  const index = createIndex(language)

  await insertMultiple(index, docs)

  return index
}

const getHighlights = (
  results: Awaited<ReturnType<typeof getSearchResults>>,
): number[] =>
  results.flatMap(({ contents }) =>
    contents.flatMap(({ display }) =>
      display.flatMap(({ highlights }) => highlights),
    ),
  )

describe('tokenization of non-ASCII text', () => {
  it('should keep German eszett instead of rewriting it to `s`', () => {
    expect(createTokenizer('de-DE').tokenize('Die Straße')).toStrictEqual([
      'die',
      'straße',
    ])
    expect(createTokenizer('de-DE').tokenize('Fußball')).toStrictEqual([
      'fußball',
    ])
  })

  it('should split and fold non-ASCII Latin words of English locales', () => {
    expect(createTokenizer('en-US').tokenize('naïve über 中文')).toStrictEqual([
      'naive',
      'uber',
      '中文',
    ])
  })

  it('should normalize Turkish `İ` and `i` identically', () => {
    expect(createTokenizer('tr-TR').tokenize('İptal')).toStrictEqual(['iptal'])
    expect(createTokenizer('tr-TR').tokenize('iptal')).toStrictEqual(['iptal'])
  })

  it('should not fold Japanese voiced sound marks', () => {
    expect(createTokenizer('ja-JP').tokenize('バグ')).toStrictEqual(['バグ'])
    expect(createTokenizer('ja-JP').tokenize('ハク')).toStrictEqual(['ハク'])
  })
})

describe('search results of non-ASCII text', () => {
  it('should return German documents containing `ß`', async () => {
    const index = await createSearchableIndex('de-DE', [
      {
        id: '0',
        heading: 'Die Straße',
        text: ['Fußball spielen auf der Straße'],
      },
    ])

    const strasseResults = getSearchResults('Straße', index)

    expect(strasseResults).toHaveLength(1)
    expect(strasseResults[0].title).toBe('Die Straße')
    expect(strasseResults[0].contents).toContainEqual({
      type: 'title',
      id: 0,
      display: [{ text: 'Die Straße', highlights: [4, 10] }],
    })
    expect(getHighlights(strasseResults).length).toBeGreaterThan(0)

    const fussballResults = getSearchResults('Fußball', index)

    expect(fussballResults).toHaveLength(1)
    expect(fussballResults[0].contents).toContainEqual({
      type: 'text',
      id: 0,
      display: [
        {
          text: 'Fußball spielen auf der Straße',
          highlights: [0, 7],
        },
      ],
    })
  })

  it('should return English documents containing accented or CJK words', async () => {
    const index = await createSearchableIndex('en-US', [
      { id: '0', heading: 'Guide to naïve, über and 中文' },
    ])

    for (const query of ['naive', 'naïve', 'uber', 'über', '中文'])
      expect(getSearchResults(query, index)).toHaveLength(1)

    const naiveResults = getSearchResults('naive', index)

    expect(naiveResults[0].contents).toContainEqual({
      type: 'title',
      id: 0,
      display: [{ text: 'Guide to naïve, über and 中文', highlights: [9, 14] }],
    })

    const cjkResults = getSearchResults('中文', index)

    expect(cjkResults[0].contents).toContainEqual({
      type: 'title',
      id: 0,
      display: [
        { text: 'Guide to naïve, über and 中文', highlights: [25, 27] },
      ],
    })
  })

  it('should return Turkish documents matching `İptal` and `iptal`', async () => {
    const index = await createSearchableIndex('tr-TR', [
      { id: '0', heading: 'İptal işlemi', text: ['İptal edildi'] },
    ])

    for (const query of ['iptal', 'İptal']) {
      const results = getSearchResults(query, index)

      expect(results).toHaveLength(1)
      expect(results[0].title).toBe('İptal işlemi')
      expect(results[0].contents).toContainEqual({
        type: 'title',
        id: 0,
        display: [{ text: 'İptal işlemi', highlights: [0, 5] }],
      })
      expect(getHighlights(results).length).toBeGreaterThan(0)
    }
  })

  it('should return and highlight decomposed Turkish documents', async () => {
    const heading = 'I\u0307ptal işlemi'
    const index = await createSearchableIndex('tr-TR', [
      { id: '0', heading, text: ['I\u0307ptal edildi'] },
    ])

    for (const query of ['iptal', 'İptal', 'i\u0307ptal']) {
      const results = getSearchResults(query, index)

      expect(results).toHaveLength(1)
      expect(results[0].title).toBe(heading)
      expect(results[0].contents).toContainEqual({
        type: 'title',
        id: 0,
        display: [{ text: heading, highlights: [0, 6] }],
      })
      expect(getHighlights(results).length).toBeGreaterThan(0)
    }
  })

  it('should return and highlight decomposed French documents', async () => {
    const heading = 'un tre\u0300s chaud'
    const index = await createSearchableIndex('fr-FR', [{ id: '0', heading }])

    const results = getSearchResults('très', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe(heading)
    expect(results[0].contents).toContainEqual({
      type: 'title',
      id: 0,
      display: [{ text: heading, highlights: [3, 8] }],
    })
  })

  it('should distinguish Japanese words with and without voiced marks', async () => {
    const index = await createSearchableIndex('ja-JP', [
      { id: '0', heading: 'バグの報告', text: ['バグを修正しました'] },
      { id: '1', heading: 'ハクの説明', text: ['ハクについて'] },
    ])

    const results = getSearchResults('バグ', index)

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('バグの報告')
    expect(getHighlights(results).length).toBeGreaterThan(0)
  })
})
