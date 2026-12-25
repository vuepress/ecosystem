import { getPageExcerpt, getPageText } from '@vuepress/helper'
import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { getFeedFiles } from '../../src/node/getFeedFiles.js'
import { getFeedOptions } from '../../src/node/getFeedOptions.js'

/**
 * The page text helpers parse the rendered HTML of a page, so their call counts
 * show how many times a page is parsed while generating the feeds.
 *
 * 页面文本工具函数会解析页面的渲染 HTML，因此它们的调用次数反映了生成 feed 时页面的解析次数。
 */
vi.mock(import('@vuepress/helper'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    getPageExcerpt: vi.fn<typeof actual.getPageExcerpt>(actual.getPageExcerpt),
    getPageText: vi.fn<typeof actual.getPageText>(actual.getPageText),
  }
})

const HOSTNAME = 'https://example.com'

const files: Record<string, string> = {
  'posts/one.md': `---
date: 2026-01-02
author: Jane Doe
category: Tech
---

# Post one

Intro paragraph with **bold** text.

<!-- more -->

## Section

More text with [a link](/guide/) and ![cover](https://example.com/cover.png).
`,
  'posts/two.md': `---
date: 2026-01-03
---

# Post two

Plain paragraph without an excerpt marker.
`,
}

interface GeneratedFeeds {
  outputs: Record<string, string>
  excerptCalls: number
  textCalls: number
}

const generateFeeds = async (): Promise<GeneratedFeeds> => {
  vi.mocked(getPageExcerpt).mockClear()
  vi.mocked(getPageText).mockClear()

  const app = await createTestApp({
    base: '/base/',
    description: 'Test site description',
    files,
    title: 'Test site',
  })

  // make the dates of the items deterministic
  for (const [index, page] of app.pages.entries()) {
    page.data.git = {
      createdTime: Date.UTC(2026, 0, index + 1),
      updatedTime: Date.UTC(2026, 0, index + 2),
    }
  }

  const options = getFeedOptions(app, {
    atom: true,
    json: true,
    rss: true,
    channel: {
      pubDate: new Date('2026-01-01T00:00:00.000Z'),
      lastUpdated: new Date('2026-01-05T00:00:00.000Z'),
    },
    hostname: HOSTNAME,
  })

  const outputs = Object.fromEntries(
    getFeedFiles(app, options, HOSTNAME).map(([filename, content]) => [
      filename,
      content,
    ]),
  )
  const excerptCalls = vi.mocked(getPageExcerpt).mock.calls.length
  const textCalls = vi.mocked(getPageText).mock.calls.length

  app.cleanup()

  return { outputs, excerptCalls, textCalls }
}

describe('feed item derived fields', () => {
  const pageCount = Object.keys(files).length

  it('should parse each page once for the fields shared by the feed formats', async () => {
    const { outputs, excerptCalls, textCalls } = await generateFeeds()

    expect(Object.keys(outputs).sort()).toStrictEqual([
      'atom.xml',
      'feed.json',
      'rss.xml',
    ])

    // `content` and `summary` parse the rendered HTML, while `description`
    // reads the text of it. Each of them is read by several feed formats.
    expect(excerptCalls).toBe(pageCount * 2)
    expect(textCalls).toBe(pageCount)
  })

  it('should keep the generated feeds unchanged', async () => {
    const { outputs } = await generateFeeds()

    expect(outputs['atom.xml']).toMatchSnapshot('atom')
    expect(outputs['feed.json']).toMatchSnapshot('json')
    expect(outputs['rss.xml']).toMatchSnapshot('rss')
  })
})
