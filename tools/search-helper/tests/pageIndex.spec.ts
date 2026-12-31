// oxlint-disable vitest/no-conditional-in-test
// oxlint-disable vitest/max-expects
import { getPageExcerpt } from '@vuepress/helper'
import { describe, expect, it, vi } from 'vitest'
import type { Bundler, Page } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { INDEX_ID_SEPARATOR } from '../src/node/index.js'
import type { IndexItem, SectionIndexItem } from '../src/node/index.js'
import { generatePageIndex } from '../src/node/pageIndex.js'
import { PathStore } from '../src/node/pathStore.js'
import { emptyTheme } from './__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(__dirname, './__fixtures__/src'),
  theme: emptyTheme,
})

// oxlint-disable-next-line node/no-top-level-await
await app.init()

/**
 * Replace the NUL separator of the index ids with a readable placeholder.
 *
 * A raw NUL character would make Git treat the snapshot file as binary. The
 * separator itself is asserted by the `data` unit tests.
 *
 * 把索引 id 的 NUL 分隔符替换为可读的占位符。
 *
 * 裸 NUL 字符会让 Git 把快照文件当成二进制文件。分隔符本身由 `data` 单元测试断言。
 *
 * @param items - Index items 索引项
 * @returns Index items with placeholder ids 占位符 id 的索引项
 */
const normalizeIndexIds = (items: IndexItem[]): unknown[] =>
  items.map((item) => ({
    ...item,
    id: item.id.replaceAll(INDEX_ID_SEPARATOR, '<nul>'),
  }))

describe(generatePageIndex, () => {
  it('should generate index', () => {
    const store = new PathStore()

    app.pages.forEach((page) => {
      page.data.excerpt = getPageExcerpt(app, page, {
        length: 0,
      })

      expect(
        normalizeIndexIds(generatePageIndex(page, store)),
      ).toMatchSnapshot()
    })
  })

  it('should generate full index', () => {
    const store = new PathStore()

    app.pages.forEach((page) => {
      page.data.excerpt = getPageExcerpt(app, page, {
        length: 0,
      })

      expect(
        normalizeIndexIds(
          generatePageIndex(page, store, {
            indexContent: true,
          }),
        ),
      ).toMatchSnapshot()
    })
  })

  it('should index the inline content of headings', () => {
    const store = new PathStore()
    const page = {
      path: '/inline-heading.html',
      title: 'Inline heading',
      contentRendered:
        '<h2 id="use-foo" tabindex="-1"><a class="header-anchor" href="#use-foo"><span>使用 <code v-pre>foo</code> 与 <a href="/guide/">指南</a> 配置</span></a></h2>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const result = generatePageIndex(page, store, { indexContent: true })
    const section = result.find(
      (item): item is SectionIndexItem =>
        'heading' in item && item.id.endsWith('#use-foo'),
    )

    expect(section?.heading).toBe('使用 foo 与 指南 配置')
  })

  it('should exclude the header anchor from the heading text', () => {
    const store = new PathStore()
    const page = {
      path: '/inline-heading-with-anchor.html',
      title: 'Inline heading with anchor',
      contentRendered:
        '<h2 id="use-bar" tabindex="-1">使用 <code v-pre>bar</code> 配置<a class="header-anchor" href="#use-bar">#</a></h2>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const result = generatePageIndex(page, store, { indexContent: true })
    const section = result.find(
      (item): item is SectionIndexItem =>
        'heading' in item && item.id.endsWith('#use-bar'),
    )

    expect(section?.heading).toBe('使用 bar 配置')
  })

  it('should keep a word separator for a line break in a heading', () => {
    const store = new PathStore()
    const page = {
      path: '/inline-heading-with-line-break.html',
      title: 'Inline heading with line break',
      contentRendered:
        '<h2 id="line-break" tabindex="-1"><a class="header-anchor" href="#line-break"><span>foo<br>bar</span></a></h2>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const result = generatePageIndex(page, store, { indexContent: true })
    const section = result.find(
      (item): item is SectionIndexItem =>
        'heading' in item && item.id.endsWith('#line-break'),
    )

    expect(section?.heading).toBe('foo bar')
  })

  it('should index the content before an excerpt marker without page.data.excerpt', () => {
    const store = new PathStore()
    const page = {
      path: '/excerpt-marker.html',
      title: 'Excerpt marker',
      contentRendered:
        '<p>Content before the marker.</p><!-- more --><h2 id="after">After</h2><p>Content after the marker.</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    expect(normalizeIndexIds(generatePageIndex(page, store))).toStrictEqual([
      {
        id: '0',
        heading: 'Excerpt marker',
        text: ['Content before the marker.'],
      },
      { id: '0<nul>#after', heading: 'After' },
    ])
  })

  it('should not collect text after an excerpt marker', () => {
    const store = new PathStore()
    const page = {
      path: '/excerpt-marker-skip.html',
      title: 'Excerpt marker skip',
      contentRendered:
        '<p>Indexed lead.</p><!-- more --><p>Hidden tail.</p><h2 id="tail">Tail heading</h2><p>Nested hidden tail.</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    // Normalizing a text node is the first step of collecting it, so `trim`
    // acts as a canary for text nodes that must not be collected at all.
    const trimSpy = vi.spyOn(String.prototype, 'trim')
    let result: IndexItem[]
    let trimmedValues: string[]

    try {
      result = generatePageIndex(page, store)
      trimmedValues = trimSpy.mock.contexts.map(String)
    } finally {
      trimSpy.mockRestore()
    }

    expect(normalizeIndexIds(result)).toStrictEqual([
      {
        id: '0',
        heading: 'Excerpt marker skip',
        text: ['Indexed lead.'],
      },
      { id: '0<nul>#tail', heading: 'Tail heading' },
    ])
    expect(trimmedValues).toContain('Indexed lead.')
    expect(trimmedValues).not.toContain('Hidden tail.')
    expect(trimmedValues).not.toContain('Nested hidden tail.')
  })

  it('should index only the auto-generated excerpt when indexContent is disabled', () => {
    const store = new PathStore()
    const page = {
      path: '/auto-excerpt.html',
      title: 'Auto excerpt',
      contentRendered:
        '<p>Content of the whole page.</p><h2 id="details">Details</h2><p>More content.</p>',
      data: { excerpt: '<p>Auto-generated excerpt.</p>' },
    } as unknown as Page<{ excerpt?: string }>

    expect(normalizeIndexIds(generatePageIndex(page, store))).toStrictEqual([
      {
        id: '0',
        heading: 'Auto excerpt',
        text: ['Auto-generated excerpt.'],
      },
      { id: '0<nul>#details', heading: 'Details' },
    ])
  })

  it('should merge an excerpt heading with the same heading in the page content', () => {
    const store = new PathStore()
    const page = {
      path: '/auto-excerpt-heading.html',
      title: 'Auto excerpt heading',
      contentRendered:
        '<p>Main lead.</p><h2 id="intro">Intro</h2><p>Main body.</p><h2 id="after">After</h2><p>After body.</p>',
      data: {
        excerpt:
          '<p>Excerpt lead.</p><h2 id="intro" tabindex="-1">Intro</h2><p>Excerpt body.</p>',
      },
    } as unknown as Page<{ excerpt?: string }>

    const items = generatePageIndex(page, store)

    expect(new Set(items.map(({ id }) => id)).size).toBe(items.length)
    expect(normalizeIndexIds(items)).toStrictEqual([
      {
        id: '0',
        heading: 'Auto excerpt heading',
        text: ['Excerpt lead.'],
      },
      {
        id: '0<nul>#intro',
        heading: 'Intro',
        text: ['Excerpt body.'],
      },
      {
        id: '0<nul>#after',
        heading: 'After',
      },
    ])

    const fullItems = generatePageIndex(page, store, { indexContent: true })

    expect(fullItems.find(({ id }) => id.endsWith('#intro'))).toStrictEqual({
      id: '0\u0000#intro',
      heading: 'Intro',
      text: ['Main body.'],
    })
    expect(fullItems.find(({ id }) => id.endsWith('#after'))).toStrictEqual({
      id: '0\u0000#after',
      heading: 'After',
      text: ['After body.'],
    })
  })

  it('should merge sections sharing the same heading id and keep the first heading', () => {
    const store = new PathStore()
    const page = {
      path: '/duplicate-heading-ids.html',
      title: 'Duplicate heading ids',
      contentRendered:
        '<p>Lead.</p><h2 id="demo">First demo</h2><p>First body.</p><h2 id="demo">Second demo</h2><p>Second body.</p><h3>No id heading</h3><p>After no id.</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const items = generatePageIndex(page, store, { indexContent: true })

    expect(new Set(items.map(({ id }) => id)).size).toBe(items.length)
    expect(normalizeIndexIds(items)).toStrictEqual([
      {
        id: '0',
        heading: 'Duplicate heading ids',
        text: ['Lead.'],
      },
      {
        id: '0<nul>#demo',
        heading: 'First demo',
        text: ['First body.', 'Second body.', 'No id heading', 'After no id.'],
      },
    ])
  })

  it('should keep repeated headings without ids in the page content', () => {
    const store = new PathStore()
    const page = {
      path: '/repeated-headings.html',
      title: 'Repeated headings',
      contentRendered:
        '<h2>Repeated</h2><p>First</p><h2>Repeated</h2><p>Second</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    expect(
      normalizeIndexIds(generatePageIndex(page, store, { indexContent: true })),
    ).toStrictEqual([
      {
        id: '0',
        heading: 'Repeated headings',
        text: ['Repeated', 'First', 'Repeated', 'Second'],
      },
    ])
  })

  it('should not collect text nodes when content indexing is disabled', () => {
    const store = new PathStore()
    const page = {
      path: '/skip-body.html',
      title: 'Skip body',
      contentRendered:
        '<div class="wrapper"><p>Unindexed body paragraph.</p><h2 id="nested">Nested heading</h2></div><p>Another unindexed paragraph.</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const trimSpy = vi.spyOn(String.prototype, 'trim')
    let result: IndexItem[]
    let trimmedValues: string[]

    try {
      result = generatePageIndex(page, store, {
        customFields: [{ getter: (): string => 'tag' }],
      })
      trimmedValues = trimSpy.mock.contexts.map(String)
    } finally {
      trimSpy.mockRestore()
    }

    expect(normalizeIndexIds(result)).toStrictEqual([
      { id: '0', heading: 'Skip body' },
      { id: '0<nul>#nested', heading: 'Nested heading' },
      { id: '0<nul>@0', customFields: ['tag'] },
    ])
    expect(trimmedValues).not.toContain('Unindexed body paragraph.')
    expect(trimmedValues).not.toContain('Another unindexed paragraph.')
  })

  it('should index the tags of every tag table', () => {
    const store = new PathStore()
    const page = {
      path: '/tag-tables.html',
      title: 'Tag tables',
      contentRendered:
        '<h3 id="h3-heading">H3 heading</h3><ul><li>List item with <strong>inline</strong> and <code>code</code></li></ul><blockquote><p>Quote in a block</p></blockquote>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    expect(
      normalizeIndexIds(generatePageIndex(page, store, { indexContent: true })),
    ).toStrictEqual([
      {
        id: '0',
        heading: 'Tag tables',
      },
      {
        id: '0<nul>#h3-heading',
        heading: 'H3 heading',
        text: ['List item with inline and code', 'Quote in a block'],
      },
    ])
  })

  it('should support customFields', () => {
    const store = new PathStore()

    app.pages.forEach((page) => {
      page.data.excerpt = getPageExcerpt(app, page, {
        length: 0,
      })

      expect(
        normalizeIndexIds(
          generatePageIndex(page, store, {
            customFields: [
              {
                getter: ({ frontmatter }: Page): string[] | string | null =>
                  (frontmatter.tag as string[] | string) || null,
              },
            ],
          }),
        ),
      ).toMatchSnapshot()
    })
  })

  it('should skip custom fields whose getter returns only empty values', () => {
    const store = new PathStore()
    const page = {
      path: '/empty-custom-fields.html',
      title: 'Empty custom fields',
      contentRendered: '',
      data: {},
      frontmatter: {},
    } as unknown as Page<{ excerpt?: string }>

    expect(
      generatePageIndex(page, store, {
        customFields: [
          {
            getter: ({ frontmatter }: Page): string[] =>
              (frontmatter.tags as string[] | undefined) ?? [],
          },
        ],
      }),
    ).toStrictEqual([])
  })

  it('should filter empty custom field values without shifting field ids', () => {
    const store = new PathStore()
    const page = {
      path: '/mixed-custom-fields.html',
      title: 'Mixed custom fields',
      contentRendered: '<p>Page content.</p>',
      data: {},
    } as unknown as Page<{ excerpt?: string }>

    const result = generatePageIndex(page, store, {
      customFields: [
        { getter: (): string[] => [] },
        { getter: (): string[] => ['', 'first'] },
        { getter: (): string[] => [''] },
        { getter: (): string[] => ['a', '', 'b'] },
        { getter: (): string | null => null },
        { getter: (): string => 'scalar' },
        {
          getter: (): string[] =>
            ['', false, null, undefined, 0, 'kept', ' '] as unknown as string[],
        },
        { getter: (): string => '' },
        { getter: (): string => ' ' },
      ],
    })

    expect(normalizeIndexIds(result)).toStrictEqual([
      { id: '0', heading: 'Mixed custom fields' },
      { id: '0<nul>@1', customFields: ['first'] },
      { id: '0<nul>@3', customFields: ['a', 'b'] },
      { id: '0<nul>@5', customFields: ['scalar'] },
      { id: '0<nul>@6', customFields: ['kept', ' '] },
      { id: '0<nul>@8', customFields: [' '] },
    ])
  })

  it('should support customFields with full index', () => {
    const store = new PathStore()

    app.pages.forEach((page) => {
      expect(
        normalizeIndexIds(
          generatePageIndex(page, store, {
            customFields: [
              {
                getter: ({ frontmatter }: Page): string[] | string | null =>
                  (frontmatter.tag as string[] | string) || null,
              },
            ],
            indexContent: true,
          }),
        ),
      ).toMatchSnapshot()
    })
  })

  it('should remove custom tags by default', () => {
    const store = new PathStore()

    // Create a mock page with custom tags
    const page = app.pages.find((p) => p.path === '/component.html')!

    const result = generatePageIndex(page, store, {
      indexContent: true,
    })

    expect(normalizeIndexIds(result)).toMatchSnapshot('default')

    const text = (
      result.find((item): item is SectionIndexItem => 'text' in item)?.text ??
      []
    ).join('')

    expect(text).toContain('Text 1')
    expect(text).toContain('Text 2')
    expect(text).toContain('Text 11')
    // Content inside custom tags should be removed
    expect(text).not.toContain('Text 3')
    expect(text).not.toContain('Text 4')
    expect(text).not.toContain('Text 5')
    expect(text).not.toContain('Text 6')
    expect(text).not.toContain('Text 7')
    expect(text).not.toContain('Text 8')
    expect(text).not.toContain('Text 9')
    expect(text).not.toContain('Text 10')
    expect(text).not.toContain('Text 12')
    expect(text).not.toContain('Text 13')
    expect(text).not.toContain('Text 14')
    expect(text).not.toContain('Text 15')
  })

  it('should preserve content inside custom tags with preserveTags', () => {
    const store = new PathStore()

    // Create a mock page with custom tags
    const page = app.pages.find((p) => p.path === '/preserve-tag.html')!

    // Without preserveTags, human-only content should be lost
    const resultWithoutPreserve = generatePageIndex(page, store, {
      indexContent: true,
    })

    // With preserveTags, human-only content should be preserved
    const resultWithPreserve = generatePageIndex(page, store, {
      indexContent: true,
      preserveTags: ['human-only', 'badge', 'donate-info'],
    })

    expect(normalizeIndexIds(resultWithoutPreserve)).toMatchSnapshot(
      'not preserve',
    )
    expect(normalizeIndexIds(resultWithPreserve)).toMatchSnapshot('preserve')

    const textWithoutPreserve = JSON.stringify(resultWithoutPreserve)
    const textWithPreserve = JSON.stringify(resultWithPreserve)

    expect(textWithoutPreserve).not.toContain('Human readable content')
    expect(textWithoutPreserve).not.toContain('text1')
    expect(textWithoutPreserve).not.toContain('text2')
    expect(textWithoutPreserve).not.toContain('text3')
    expect(textWithoutPreserve).not.toContain('text4')

    expect(textWithPreserve).toContain('Human readable content')
    // Robot-only content should still be lost since it's not in preserveTags
    expect(textWithPreserve).not.toContain('Robot content')
    expect(textWithPreserve).toContain('text1')
    expect(textWithPreserve).toContain('text2')
    expect(textWithPreserve).toContain('text3')
    expect(textWithPreserve).toContain('text4')
  })
})
