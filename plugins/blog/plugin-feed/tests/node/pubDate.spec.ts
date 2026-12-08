import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { FeedItem } from '../../src/node/feed/item.js'
import type { ResolvedFeedOptions } from '../../src/node/getFeedOptions.js'
import type { FeedPage } from '../../src/typings/index.js'

const createdTime = Date.UTC(2024, 0, 2, 3, 4, 5)

const createItem = (
  frontmatter: Record<string, unknown>,
  git?: { createdTime: number },
): FeedItem =>
  new FeedItem(
    {
      options: { base: '/' },
      siteData: { base: '/' },
    } as unknown as App,
    { getter: {} } as ResolvedFeedOptions,
    {
      contentRendered: '',
      frontmatter,
      data: { git },
    } as unknown as FeedPage,
    'https://example.com',
  )

describe(FeedItem, () => {
  it('parses an ISO date string', () => {
    expect(
      createItem({ date: '2026-03-15T10:00:00.000Z' }).pubDate?.getTime(),
    ).toBe(Date.UTC(2026, 2, 15, 10, 0, 0))
  })

  it('parses a space separated date string', () => {
    expect(createItem({ date: '2026-01-01 10:00:00' }).pubDate?.getTime()).toBe(
      new Date(2026, 0, 1, 10, 0, 0).getTime(),
    )
  })

  it('parses a numeric timestamp', () => {
    expect(createItem({ date: Date.UTC(2026, 0, 1) }).pubDate?.getTime()).toBe(
      Date.UTC(2026, 0, 1),
    )
  })

  it('keeps a Date instance', () => {
    expect(
      createItem({ date: new Date(Date.UTC(2026, 3, 1)) }).pubDate?.getTime(),
    ).toBe(Date.UTC(2026, 3, 1))
  })

  it('parses frontmatter.time when date is missing', () => {
    expect(
      createItem({ time: '2026-02-01T00:00:00.000Z' }).pubDate?.getTime(),
    ).toBe(Date.UTC(2026, 1, 1))
  })

  it('prefers a valid date over the git created time', () => {
    expect(
      createItem(
        { date: '2026-03-15T10:00:00.000Z' },
        { createdTime },
      ).pubDate?.getTime(),
    ).toBe(Date.UTC(2026, 2, 15, 10, 0, 0))
  })

  it('ignores a numeric time of day in time', () => {
    expect(
      createItem({ time: 45296 }, { createdTime }).pubDate?.getTime(),
    ).toBe(createdTime)
  })

  it('ignores a numeric time of day in date', () => {
    expect(
      createItem({ date: 45296 }, { createdTime }).pubDate?.getTime(),
    ).toBe(createdTime)
  })

  it('falls back to the git created time for an unparsable date', () => {
    expect(
      createItem({ date: 'not a date' }, { createdTime }).pubDate?.getTime(),
    ).toBe(createdTime)
  })

  it('returns null for an unparsable date without a created time', () => {
    const { pubDate } = createItem({ date: 'not a date' })

    expect(pubDate).toBeNull()
  })

  it('returns null for an invalid Date instance', () => {
    expect(createItem({ date: new Date('not a date') }).pubDate).toBeNull()
  })

  it('returns null for an out-of-range numeric timestamp', () => {
    expect(createItem({ date: 1e20 }).pubDate).toBeNull()
  })

  it('falls back to the git created time for an out-of-range numeric timestamp', () => {
    expect(createItem({ date: 1e20 }, { createdTime }).pubDate?.getTime()).toBe(
      createdTime,
    )
  })

  it('returns null when the page has no date', () => {
    expect(createItem({}).pubDate).toBeNull()
  })
})
