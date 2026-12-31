import { describe, expect, it } from 'vitest'

import { buildSearchResults } from '../src/shared/buildSearchResults.js'
import { INDEX_ID_SEPARATOR } from '../src/shared/data.js'

const getPageTitle = (): undefined => undefined

describe(buildSearchResults, () => {
  it('should group hits by page and use the page document title', () => {
    const results = buildSearchResults({
      hits: [
        { id: '0', score: 5, document: { id: '0', heading: 'Hello world' } },
        {
          id: `0${INDEX_ID_SEPARATOR}#install`,
          score: 3,
          document: {
            id: `0${INDEX_ID_SEPARATOR}#install`,
            heading: 'Hello install',
            text: ['Hello there'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
    expect(results[0].contents).toMatchObject([
      { type: 'title', id: 0 },
      { type: 'heading', id: 0, anchor: 'install' },
      { type: 'text', id: 0, anchor: 'install' },
    ])
  })

  it('should add the custom field index to the matched item', () => {
    const results = buildSearchResults({
      hits: [
        { id: '0', score: 5, document: { id: '0', heading: 'Hello world' } },
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 2,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: hello'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results[0].contents).toMatchObject([
      { type: 'title', id: 0 },
      { type: 'customField', id: 0, index: '1' },
    ])
  })

  it('should merge the matched contents of the terms for one text', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 1,
          document: {
            id: '0',
            heading: 'Hello world',
            text: ['Hello VuePress world', 'Hello VuePress'],
          },
        },
      ],
      displayTerms: ['hello', 'world'],
      getPageTitle,
    })

    expect(results[0].contents).toStrictEqual([
      {
        type: 'title',
        id: 0,
        display: [{ text: 'Hello world', highlights: [0, 5, 6, 11] }],
      },
      {
        type: 'text',
        id: 0,
        display: [{ text: 'Hello VuePress world', highlights: [0, 5, 15, 20] }],
      },
      {
        type: 'text',
        id: 0,
        display: [{ text: 'Hello VuePress', highlights: [0, 5] }],
      },
    ])
  })

  it('should merge the matched contents of the terms for one custom field', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 2,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: hello world', 'tags: hello'],
          },
        },
      ],
      displayTerms: ['hello', 'world'],
      getPageTitle,
    })

    expect(results[0].contents).toStrictEqual([
      {
        type: 'customField',
        id: 0,
        index: '1',
        display: [
          { text: 'author: hello world', highlights: [8, 13, 14, 19] },
          { text: 'tags: hello', highlights: [6, 11] },
        ],
      },
    ])
  })

  it('should treat an anchor holding a kind marker as a section', () => {
    const results = buildSearchResults({
      hits: [
        { id: '0', score: 5, document: { id: '0', heading: 'Hello world' } },
        {
          id: `0${INDEX_ID_SEPARATOR}#a@b`,
          score: 2,
          document: {
            id: `0${INDEX_ID_SEPARATOR}#a@b`,
            heading: 'Hello anchor',
            text: ['Hello there'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results[0].contents).toMatchObject([
      { type: 'title', id: 0 },
      { type: 'heading', id: 0, anchor: 'a@b' },
      { type: 'text', id: 0, anchor: 'a@b' },
    ])
  })

  it('should highlight the matched content', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 1,
          document: { id: '0', heading: 'Hello world' },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results[0].contents[0].display).toStrictEqual([
      { text: 'Hello world', highlights: [0, 5] },
    ])
  })

  it('should use the terms of a hit when it provides its own', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 1,
          terms: ['world'],
          document: { id: '0', heading: 'Hello world' },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results[0].contents[0].display).toStrictEqual([
      { text: 'Hello world', highlights: [6, 11] },
    ])
  })

  it('should drop pages without matched content', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 1,
          document: { id: '0', heading: 'Nothing' },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(results).toHaveLength(0)
  })

  it('should fall back to the page title of the index', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: `3${INDEX_ID_SEPARATOR}#install`,
          score: 1,
          document: {
            id: `3${INDEX_ID_SEPARATOR}#install`,
            heading: 'Hello install',
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle: (pageId) => `Page ${pageId}`,
    })

    expect(results[0].title).toBe('Page 3')
  })

  it('should sort results by the highest score when the strategy is `max`', () => {
    const results = buildSearchResults({
      hits: [
        { id: '0', score: 9, document: { id: '0', heading: 'Hello alpha' } },
        {
          id: `0${INDEX_ID_SEPARATOR}#a`,
          score: 1,
          document: { id: `0${INDEX_ID_SEPARATOR}#a`, heading: 'Hello' },
        },
        { id: '1', score: 6, document: { id: '1', heading: 'Hello beta' } },
        {
          id: `1${INDEX_ID_SEPARATOR}#a`,
          score: 6,
          document: { id: `1${INDEX_ID_SEPARATOR}#a`, heading: 'Hello' },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      sortStrategy: 'max',
    })

    expect(results.map(({ title }) => title)).toStrictEqual([
      'Hello alpha',
      'Hello beta',
    ])
  })

  it('should sort results by the total score when the strategy is `total`', () => {
    const results = buildSearchResults({
      hits: [
        { id: '0', score: 9, document: { id: '0', heading: 'Hello alpha' } },
        {
          id: `0${INDEX_ID_SEPARATOR}#a`,
          score: 1,
          document: { id: `0${INDEX_ID_SEPARATOR}#a`, heading: 'Hello' },
        },
        { id: '1', score: 6, document: { id: '1', heading: 'Hello beta' } },
        {
          id: `1${INDEX_ID_SEPARATOR}#a`,
          score: 6,
          document: { id: `1${INDEX_ID_SEPARATOR}#a`, heading: 'Hello' },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      sortStrategy: 'total',
    })

    expect(results.map(({ title }) => title)).toStrictEqual([
      'Hello beta',
      'Hello alpha',
    ])
  })

  it('should not add matched content when the query does not match', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 1,
          document: { id: '0', heading: 'Hello', text: ['Nothing here'] },
        },
      ],
      displayTerms: ['missing'],
      getPageTitle,
    })

    expect(results).toHaveLength(0)
  })

  it('should not add a custom field item when the query does not match it', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 1,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: Alice'],
          },
        },
      ],
      displayTerms: ['missing'],
      getPageTitle,
    })

    expect(results).toHaveLength(0)
  })

  it('should only build heading matches when properties only allow heading', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 5,
          document: {
            id: '0',
            heading: 'Hello world',
            text: ['Hello page content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}#install`,
          score: 3,
          document: {
            id: `0${INDEX_ID_SEPARATOR}#install`,
            heading: 'Hello install',
            text: ['Hello section content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 4,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: Hello'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      properties: ['heading'],
    })

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
    expect(results[0].contents).toMatchObject([
      { type: 'title', id: 0 },
      { type: 'heading', id: 0, anchor: 'install' },
    ])
    expect(results[0].contents.map(({ type }) => type)).toStrictEqual([
      'title',
      'heading',
    ])
  })

  it('should only build text matches when properties only allow text', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 5,
          document: {
            id: '0',
            heading: 'Hello world',
            text: ['Hello page content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}#install`,
          score: 3,
          document: {
            id: `0${INDEX_ID_SEPARATOR}#install`,
            heading: 'Hello install',
            text: ['Hello section content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 4,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: Hello'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      properties: ['text'],
    })

    expect(results).toHaveLength(1)
    // The page title is still available as the title of the result
    expect(results[0].title).toBe('Hello world')
    expect(results[0].contents).toMatchObject([
      { type: 'text', id: 0, display: [{ text: 'Hello page content' }] },
      {
        type: 'text',
        id: 0,
        anchor: 'install',
        display: [{ text: 'Hello section content' }],
      },
    ])
    expect(results[0].contents.map(({ type }) => type)).toStrictEqual([
      'text',
      'text',
    ])
  })

  it('should only build custom field matches when properties only allow customFields', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 5,
          document: {
            id: '0',
            heading: 'Hello world',
            text: ['Hello page content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}#install`,
          score: 3,
          document: {
            id: `0${INDEX_ID_SEPARATOR}#install`,
            heading: 'Hello install',
            text: ['Hello section content'],
          },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 4,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: Hello'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      properties: ['customFields'],
    })

    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Hello world')
    expect(results[0].contents).toMatchObject([
      { type: 'customField', id: 0, index: '1' },
    ])
    expect(results[0].contents.map(({ type }) => type)).toStrictEqual([
      'customField',
    ])
  })

  it('should not build custom field matches when properties exclude customFields', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 5,
          document: { id: '0', heading: 'Hello world' },
        },
        {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          score: 4,
          document: {
            id: `0${INDEX_ID_SEPARATOR}@1`,
            customFields: ['author: Hello'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      properties: ['heading', 'text'],
    })

    expect(results).toHaveLength(1)
    expect(results[0].contents).toMatchObject([{ type: 'title', id: 0 }])
  })

  it('should keep building every field when properties is omitted or a wildcard', () => {
    const hits = [
      {
        id: '0',
        score: 5,
        document: {
          id: '0',
          heading: 'Hello world',
          text: ['Hello page content'],
        },
      },
      {
        id: `0${INDEX_ID_SEPARATOR}#install`,
        score: 3,
        document: {
          id: `0${INDEX_ID_SEPARATOR}#install`,
          heading: 'Hello install',
          text: ['Hello section content'],
        },
      },
      {
        id: `0${INDEX_ID_SEPARATOR}@1`,
        score: 4,
        document: {
          id: `0${INDEX_ID_SEPARATOR}@1`,
          customFields: ['author: Hello'],
        },
      },
    ]
    const baseline = buildSearchResults({
      hits,
      displayTerms: ['hello'],
      getPageTitle,
    })

    expect(baseline[0].contents.map(({ type }) => type)).toStrictEqual([
      'title',
      'text',
      'heading',
      'text',
      'customField',
    ])
    expect(
      buildSearchResults({
        hits,
        displayTerms: ['hello'],
        getPageTitle,
        properties: undefined,
      }),
    ).toStrictEqual(baseline)
    expect(
      buildSearchResults({
        hits,
        displayTerms: ['hello'],
        getPageTitle,
        properties: '*',
      }),
    ).toStrictEqual(baseline)
    expect(
      buildSearchResults({
        hits,
        displayTerms: ['hello'],
        getPageTitle,
        properties: ['heading', 'text', 'customFields'],
      }),
    ).toStrictEqual(baseline)
  })

  it('should not build matched items from id when properties only allow id', () => {
    const results = buildSearchResults({
      hits: [
        {
          id: '0',
          score: 5,
          document: {
            id: '0',
            heading: 'Hello world',
            text: ['Hello page content'],
          },
        },
      ],
      displayTerms: ['hello'],
      getPageTitle,
      properties: ['id'],
    })

    expect(results).toHaveLength(0)
  })
})
