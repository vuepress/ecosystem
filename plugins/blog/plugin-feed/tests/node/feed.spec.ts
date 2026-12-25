import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'
import type { ElementCompact } from 'xml-js'
import { xml2js } from 'xml-js'

import { FeedItem } from '../../src/node/feed/item.js'
import { FeedStore } from '../../src/node/feed/store.js'
import { getAtomFeed } from '../../src/node/generator/atom/index.js'
import { getRssFeed } from '../../src/node/generator/rss/index.js'
import type { ResolvedFeedOptions } from '../../src/node/getFeedOptions.js'
import { getFeedOptions } from '../../src/node/getFeedOptions.js'
import type { FeedEnclosure, FeedPage } from '../../src/typings/index.js'

const TITLE = `A & B < C > D " E ' F`
const DESCRIPTION = `Text & <markup> "quoted" 'single'`
const AUTHOR_NAME = `Jane & John <jane@example.com>`
const AUTHOR_EMAIL = `jane+feed&test@example.com`
const CATEGORY = `Tech & <Science>`
const CONTENT = `<p>Hello & "world" <b>bold</b> ]]> tail</p>`
const SUMMARY = `Summary & <b>bold</b> ]]> end`

/** Entities that only appear when the text is escaped twice by `xml-js` */
const DOUBLE_ESCAPED_ENTITIES = [
  '&amp;lt;',
  '&amp;gt;',
  '&amp;quot;',
  '&amp;apos;',
  '&amp;amp;',
]

const createItem = (overrides: Record<string, unknown> = {}): FeedItem =>
  ({
    isValid: true,
    title: TITLE,
    link: 'https://example.com/posts/1',
    guid: 'https://example.com/posts/1',
    description: DESCRIPTION,
    author: [{ name: AUTHOR_NAME, email: AUTHOR_EMAIL }],
    category: [{ name: CATEGORY, domain: 'https://example.com/categories' }],
    contributor: [],
    pubDate: new Date('2024-01-02T03:04:05.000Z'),
    lastUpdated: new Date('2024-02-03T04:05:06.000Z'),
    summary: null,
    content: CONTENT,
    enclosure: null,
    copyright: null,
    ...overrides,
  }) as unknown as FeedItem

const createStore = (items: FeedItem[]): FeedStore => {
  const app = {
    siteData: {
      base: '/',
      title: 'Test site',
      description: 'Test site description',
      lang: 'en-US',
      locales: {},
    },
  } as unknown as App
  const store = new FeedStore(
    app,
    getFeedOptions(app, { hostname: 'https://example.com' })['/'],
    '/',
  )

  items.forEach((item) => store.add(item))

  return store
}

const parse = (xml: string): ElementCompact => xml2js(xml, { compact: true })

/**
 * Read the text of a parsed node
 *
 * `xml-js` parses consecutive CDATA sections as an array, whose items are
 * concatenated by an XML parser.
 *
 * 读取解析后节点的文本
 *
 * `xml-js` 会将连续的 CDATA 段解析为数组，XML 解析器会将其各项拼接起来。
 *
 * @param value - Parsed text or CDATA value / 解析后的文本或 CDATA 值
 * @returns Concatenated text / 拼接后的文本
 */
const getParsedText = (value: unknown): string => {
  if (Array.isArray(value))
    return value.every((item) => typeof item === 'string') ? value.join('') : ''

  return typeof value === 'string' ? value : ''
}

describe('feed XML round-trip', () => {
  describe(getRssFeed, () => {
    const xml = getRssFeed(createStore([createItem()]))
    const { channel } = parse(xml).rss

    it('should not contain double-escaped entities', () => {
      for (const entity of DOUBLE_ESCAPED_ENTITIES)
        expect(xml).not.toContain(entity)
    })

    it('should round-trip channel fields', () => {
      expect(channel.title._text).toBe('Test site')
      expect(channel.description._text).toBe('Test site description')
      expect(channel.link._text).toBe('https://example.com/')
    })

    it('should round-trip item fields', () => {
      expect(channel.item.title._text).toBe(TITLE)
      expect(channel.item.description._text).toBe(DESCRIPTION)
      expect(channel.item.link._text).toBe('https://example.com/posts/1')
      expect(channel.item.author._text).toBe(`${AUTHOR_EMAIL} (${AUTHOR_NAME})`)
      expect(channel.item.category._text).toBe(CATEGORY)
      expect(channel.item.category._attributes.domain).toBe(
        'https://example.com/categories',
      )
    })

    it('should not mark an item as syndicated from another feed', () => {
      expect(channel.item.source).toBeUndefined()
      expect(xml).not.toContain('<source')
    })

    it('should only declare the namespaces used by the document', () => {
      expect(parse(xml).rss._attributes).toMatchObject({
        'version': '2.0',
        'xmlns:atom': 'http://www.w3.org/2005/Atom',
        'xmlns:content': 'http://purl.org/rss/1.0/modules/content/',
      })
      expect(parse(xml).rss._attributes['xmlns:dc']).toBeUndefined()

      const xmlWithoutContent = getRssFeed(
        createStore([createItem({ content: '' })]),
      )

      expect(xmlWithoutContent).not.toContain('content:encoded')
      expect(
        parse(xmlWithoutContent).rss._attributes['xmlns:content'],
      ).toBeUndefined()
    })

    it('should keep CDATA content valid and unchanged', () => {
      expect(getParsedText(channel.item['content:encoded']._cdata)).toBe(
        CONTENT,
      )
    })
  })

  describe(getAtomFeed, () => {
    const xml = getAtomFeed(
      createStore([
        createItem(),
        createItem({
          title: `Second & <entry> "quoted"`,
          link: 'https://example.com/posts/2',
          guid: 'https://example.com/posts/2',
          description: DESCRIPTION,
          summary: SUMMARY,
        }),
      ]),
    )
    const { feed } = parse(xml)
    const [firstEntry, secondEntry] = feed.entry

    it('should not contain double-escaped entities', () => {
      for (const entity of DOUBLE_ESCAPED_ENTITIES)
        expect(xml).not.toContain(entity)
    })

    it('should round-trip feed fields', () => {
      expect(feed.title._text).toBe('Test site')
      expect(feed.subtitle._text).toBe('Test site description')
      expect(feed.id._text).toBe('https://example.com/')
    })

    it('should round-trip entry fields', () => {
      expect(firstEntry.title._text).toBe(TITLE)
      expect(firstEntry.id._text).toBe('https://example.com/posts/1')
      expect(firstEntry.link._attributes.href).toBe(
        'https://example.com/posts/1',
      )
      expect(firstEntry.category._attributes.term).toBe(CATEGORY)
      expect(firstEntry.category._attributes.scheme).toBe('')
      expect(firstEntry.author.name._text).toBe(AUTHOR_NAME)
      expect(firstEntry.author.email._text).toBe(AUTHOR_EMAIL)
      expect(getParsedText(secondEntry.title._text)).toBe(
        `Second & <entry> "quoted"`,
      )
    })

    it('should keep text summary, CDATA summary and CDATA content unchanged', () => {
      expect(firstEntry.summary._text).toBe(DESCRIPTION)
      expect(getParsedText(secondEntry.summary._cdata)).toBe(SUMMARY)
      expect(getParsedText(firstEntry.content._cdata)).toBe(CONTENT)
    })
  })
})

describe('rss enclosure', () => {
  const url = 'https://example.com/pic.png?v=2'

  const getEnclosure = (enclosure: FeedEnclosure): Record<string, string> => {
    const xml = getRssFeed(createStore([createItem({ enclosure })]))

    return parse(xml).rss.channel.item.enclosure._attributes as Record<
      string,
      string
    >
  }

  it('writes the url and MIME type of the enclosure', () => {
    expect(getEnclosure({ url, type: 'image/png' })).toMatchObject({
      url,
      type: 'image/png',
    })
  })

  it('keeps the byte size when it is known', () => {
    const { length } = getEnclosure({ url, type: 'image/png', length: 2048 })

    expect(length).toBe('2048')
  })

  it('omits the byte size when it is unknown', () => {
    expect(getEnclosure({ url, type: 'image/png' })).not.toHaveProperty(
      'length',
    )
  })
})

describe(FeedItem, () => {
  const createItemWithPage = (page: Partial<FeedPage> = {}): FeedItem =>
    new FeedItem(
      {
        options: { base: '/' },
        siteData: { base: '/' },
      } as unknown as App,
      { getter: {} } as ResolvedFeedOptions,
      {
        content: '',
        contentRendered: '',
        frontmatter: {},
        ...page,
      } as unknown as FeedPage,
      'https://example.com',
    )

  const createItemWithText = (contentRendered: string): FeedItem =>
    createItemWithPage({ contentRendered })

  describe('image', () => {
    it('reads the URL of a markdown image without its title', () => {
      const item = createItemWithPage({
        content: '![alt](/pic.png "Title")',
      })

      expect(item.image).toBe('https://example.com/pic.png')
    })
  })

  describe('enclosure', () => {
    it('infers the MIME type of an image URL with a query string', () => {
      const item = createItemWithPage({
        frontmatter: { banner: 'https://example.com/pic.png?v=2' },
      })

      expect(item.enclosure).toStrictEqual({
        url: 'https://example.com/pic.png?v=2',
        type: 'image/png',
      })
    })

    it('infers the MIME type of an image URL with a hash', () => {
      const item = createItemWithPage({
        frontmatter: { cover: 'https://example.com/pic.jpg#figure' },
      })

      expect(item.enclosure).toStrictEqual({
        url: 'https://example.com/pic.jpg#figure',
        type: 'image/jpeg',
      })
    })

    it('falls back to a generic MIME type for an unknown extension', () => {
      const item = createItemWithPage({
        frontmatter: { cover: 'https://example.com/image?id=1' },
      })

      expect(item.enclosure).toStrictEqual({
        url: 'https://example.com/image?id=1',
        type: 'application/octet-stream',
      })
    })

    it('does not make up a byte size', () => {
      const item = createItemWithPage({
        frontmatter: { cover: 'https://example.com/pic.png' },
      })

      expect(item.enclosure).not.toHaveProperty('length')
    })
  })

  it('keeps a complete text of the limit', () => {
    expect(createItemWithText(`<p>${'a'.repeat(180)}</p>`).description).toBe(
      'a'.repeat(180),
    )
  })

  it('adds the ellipsis to a text longer than the limit', () => {
    expect(
      createItemWithText(`<p>${'a'.repeat(180)}</p><p>${'a'.repeat(100)}</p>`)
        .description,
    ).toBe(`${'a'.repeat(177)}...`)
  })
})
