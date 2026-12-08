import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { getFeedChannelOptions } from '../../src/node/getFeedChannelOptions.js'
import type {
  FeedChannelOptions,
  FeedPluginOptions,
} from '../../src/typings/index.js'

const createApp = (): App =>
  ({
    siteData: {
      base: '/',
      title: 'Test site',
      description: 'Test site description',
      lang: 'en-US',
      locales: {},
    },
  }) as unknown as App

const createOptions = (
  channel: Record<string, unknown> = {},
): FeedPluginOptions => ({
  hostname: 'https://example.com',
  ...({ channel } as Partial<FeedChannelOptions> as Record<string, unknown>),
})

describe(getFeedChannelOptions, () => {
  it('derives the default copyright from a string author name', () => {
    const channel = getFeedChannelOptions(
      createApp(),
      createOptions({ author: 'Jane Doe' }),
    )

    expect(channel.copyright).toBe('Copyright by Jane Doe')
  })

  it('derives the default copyright from an author object', () => {
    const channel = getFeedChannelOptions(
      createApp(),
      createOptions({
        author: { name: 'Jane Doe', email: 'jane@example.com' },
      }),
    )

    expect(channel.copyright).toBe('Copyright by Jane Doe')
  })

  it('derives the default copyright from the first author of an array', () => {
    const channel = getFeedChannelOptions(
      createApp(),
      createOptions({ author: [{ name: 'Jane Doe' }, { name: 'John Doe' }] }),
    )

    expect(channel.copyright).toBe('Copyright by Jane Doe')
  })

  it('keeps an explicit copyright', () => {
    const channel = getFeedChannelOptions(
      createApp(),
      createOptions({ author: 'Jane Doe', copyright: 'All rights reserved' }),
    )

    expect(channel.copyright).toBe('All rights reserved')
  })

  it('leaves the copyright empty without an author', () => {
    const channel = getFeedChannelOptions(createApp(), createOptions())

    expect(channel.copyright).toBe('')
  })
})
