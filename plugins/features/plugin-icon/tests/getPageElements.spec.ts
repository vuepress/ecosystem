import { cheerio } from '@vuepress/helper'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import {
  extractIconsFromComponents,
  parseComponentFields,
} from '../src/node/extractIconsFromComponents.js'
import { getComponentFieldsTagNames } from '../src/node/getComponentFieldsTagNames.js'
import { getComponentTagNames } from '../src/node/getComponentTagNames.js'
import { getIconsToBundle } from '../src/node/getIconsToBundle.js'
import { getPageElements } from '../src/node/getPageElements.js'
import type { HtmlElement } from '../src/node/getPageElements.js'
import { getScannedIcons } from '../src/node/getScannedIcons.js'
import { getUsedIcons } from '../src/node/getUsedIcons.js'
import { logger } from '../src/node/utils.js'

interface PageContent {
  contentRendered?: string
  template?: string
  frontmatter?: Record<string, unknown>
}

const createApp = (pages: PageContent[]): App =>
  ({
    pages: pages.map(
      ({ contentRendered = '', template, frontmatter = {} }) => ({
        contentRendered,
        frontmatter,
        sfcBlocks: { template: template ? { content: template } : null },
      }),
    ),
  }) as unknown as App

const FIELDS = ['VPCustom.icon', 'VPTest.files[*]']

const getTags = (
  component = 'VPIcon',
  fields: readonly string[] = FIELDS,
): ReadonlySet<string> =>
  new Set([
    ...getComponentTagNames(component),
    ...getComponentFieldsTagNames(parseComponentFields(fields)),
  ])

/**
 * Run a collector and capture the warnings it logs
 *
 * 运行采集器并捕获其输出的警告
 *
 * @param collect - Collector to run / 需要运行的采集器
 * @returns Icons and warnings / 图标与警告
 */
const capture = async (
  collect: () => Promise<string[]> | string[],
): Promise<{ icons: string[]; warnings: string[] }> => {
  const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => {})

  try {
    const icons = await collect()
    const warnings = warnSpy.mock.calls.flatMap(([warning]) =>
      warning == null ? [] : [warning],
    )

    return { icons, warnings }
  } finally {
    warnSpy.mockRestore()
  }
}

/**
 * Get the tag name and the attributes of the elements, for comparison
 *
 * 获取元素的标签名与属性，用于比较
 *
 * @param elements - Elements / 元素
 * @returns Pairs of tag name and attributes / 标签名与属性的组合
 */
const getElementPairs = (
  elements: HtmlElement[],
): [string, Record<string, string>][] =>
  elements.map(({ tagName, attribs }) => [tagName, attribs])

describe(getPageElements, () => {
  it('should keep every tag when no tag name is given', () => {
    const app = createApp([
      {
        contentRendered:
          '<div><p>Text</p><span><VPIcon icon="mdi:home" /></span></div>',
      },
    ])
    const { contentRendered, template } = getPageElements(app.pages[0])

    expect(contentRendered.map(({ tagName }) => tagName)).toStrictEqual([
      'div',
      'p',
      'span',
      'vpicon',
    ])
    expect(template).toStrictEqual([])
  })

  it('should keep only the given tags in the document order', () => {
    const app = createApp([
      {
        contentRendered: `\
<div class="wrapper">
  <p><VPIcon icon="mdi:nested" /></p>
  <vp-icon icon="mdi:kebab" />
  <VPCustom icon="mdi:custom" />
  <v-p-test :files="['mdi:f']" />
  <Icon icon="mdi:other" />
</div>`,
        template: '<span><VPIcon icon="mdi:template" /></span>',
      },
    ])
    const { contentRendered, template } = getPageElements(app.pages[0], {
      tags: getTags(),
    })

    // `vp-icon` is not a form resolved by `getComponentTagNames`, so it is
    // dropped as well as the elements of the other components
    expect(contentRendered.map(({ tagName }) => tagName)).toStrictEqual([
      'vpicon',
      'vpcustom',
      'v-p-test',
    ])
    expect(contentRendered.map(({ attribs }) => attribs.icon)).toStrictEqual([
      'mdi:nested',
      'mdi:custom',
      undefined,
    ])
    expect(template.map(({ attribs }) => attribs.icon)).toStrictEqual([
      'mdi:template',
    ])
  })

  it('should keep no element when the tag names are empty', () => {
    const app = createApp([
      { contentRendered: '<p><VPIcon icon="mdi:home" /></p>' },
    ])
    const { contentRendered, template } = getPageElements(app.pages[0], {
      tags: new Set(),
    })

    expect(contentRendered).toStrictEqual([])
    expect(template).toStrictEqual([])
  })

  it('should parse only the contents that may hold the given tags', () => {
    const parseHTML = vi.spyOn(cheerio, 'parseHTML')
    const app = createApp([
      { contentRendered: '<h1>Title</h1><p>Text</p><div><span>x</span></div>' },
      {
        contentRendered:
          '<!-- <VPIcon icon="mdi:comment" /> --><p><VPIcon icon="mdi:real" /></p>',
      },
    ])
    const [plain, commented] = app.pages.map((page) =>
      getPageElements(page, { tags: getTags() }),
    )

    expect(plain.contentRendered).toStrictEqual([])
    expect(
      commented.contentRendered.map(({ attribs }) => attribs.icon),
    ).toStrictEqual(['mdi:real'])

    // the first page does not hold any tag and is not parsed at all, while the
    // second one is parsed, as the tag appears in its comment
    expect(parseHTML).toHaveBeenCalledTimes(1)

    parseHTML.mockRestore()
  })
})

const fixtures: {
  name: string
  pages: PageContent[]
  icons: string[]
  component?: string
  fields?: string[]
}[] = [
  {
    name: 'a page without any icon component',
    pages: [
      {
        contentRendered:
          '<h1>Title</h1><p>Text</p><div class="wrapper"><span>more</span></div><pre><code>const a = 1</code></pre>',
      },
    ],
    icons: [],
  },
  {
    name: 'an icon component nested in other elements',
    pages: [
      {
        contentRendered:
          '<ul><li><span><VPIcon icon="mdi:nested" /></span></li></ul>',
      },
    ],
    icons: ['mdi:nested'],
  },
  {
    name: 'the kebab-case form of the icon component',
    pages: [{ contentRendered: '<v-p-icon icon="mdi:kebab" />' }],
    icons: ['mdi:kebab'],
  },
  {
    name: 'the tag spelling that is not resolved by Vue',
    pages: [{ contentRendered: '<vp-icon icon="mdi:unresolved" />' }],
    icons: [],
  },
  {
    name: 'icons in the template block of markdown',
    pages: [
      {
        contentRendered: '<p>Text</p>',
        template:
          '<VPIcon icon="mdi:template" /><VPCustom icon="mdi:custom" />',
      },
    ],
    icons: ['mdi:template', 'mdi:custom'],
  },
  {
    name: 'icons in HTML comments',
    pages: [
      {
        contentRendered:
          '<!-- <VPIcon icon="mdi:comment" /> --><p><VPIcon icon="mdi:real" /></p>',
      },
    ],
    icons: ['mdi:real'],
  },
  {
    name: 'multiple scanned components',
    pages: [
      {
        contentRendered:
          '<VPCustom icon="mdi:custom" /><VPTest :files="[&#39;mdi:f1&#39;, &#39;mdi:f2&#39;]" /><VPIcon icon="mdi:icon" /><Other icon="mdi:other" />',
      },
    ],
    icons: ['mdi:icon', 'mdi:custom', 'mdi:f1', 'mdi:f2'],
  },
  {
    name: 'a bound JSON prop',
    pages: [{ contentRendered: `<VPCustom :icon="'mdi:bound'" />` }],
    icons: ['mdi:bound'],
  },
  {
    name: 'bound props that cannot be parsed',
    pages: [
      {
        contentRendered:
          '<VPTest :files="myFiles" /><VPCustom v-bind="props" />',
      },
    ],
    icons: [],
  },
  {
    name: 'a custom icon component',
    component: 'MyIcon',
    pages: [
      {
        contentRendered:
          '<div><my-icon icon="mdi:custom" /><v-p-custom icon="mdi:scanned" /><VPIcon icon="mdi:default" /></div>',
      },
    ],
    icons: ['mdi:custom', 'mdi:scanned'],
  },
]

describe('the filtered elements', () => {
  it.each(fixtures)(
    'should keep the consumers identical for $name',
    async ({ pages, icons, component = 'VPIcon', fields = FIELDS }) => {
      const app = createApp(pages)
      const parsedFields = parseComponentFields(fields)
      const tags = new Set([
        ...getComponentTagNames(component),
        ...getComponentFieldsTagNames(parsedFields),
      ])

      // the implementation before the filtering, which collects every element
      const legacyPages = app.pages.map((page) => getPageElements(page))
      const filteredPages = app.pages.map((page) =>
        getPageElements(page, { tags }),
      )

      // the filtered elements are exactly the matching subsequence of the
      // legacy elements, with the same attributes and the same order
      for (const index of app.pages.keys()) {
        for (const key of ['contentRendered', 'template'] as const) {
          expect(getElementPairs(filteredPages[index][key])).toStrictEqual(
            getElementPairs(
              legacyPages[index][key].filter((element) =>
                tags.has(element.tagName),
              ),
            ),
          )
        }
      }

      // and the consumers read the same icons and log the same warnings
      const filteredUsed = await capture(() =>
        getUsedIcons(filteredPages, component),
      )
      const legacyUsed = await capture(() =>
        getUsedIcons(legacyPages, component),
      )
      const filteredProps = await capture(() =>
        extractIconsFromComponents(filteredPages, parsedFields),
      )
      const legacyProps = await capture(() =>
        extractIconsFromComponents(legacyPages, parsedFields),
      )

      expect(filteredUsed).toStrictEqual(legacyUsed)
      expect(filteredProps).toStrictEqual(legacyProps)

      const legacy = await capture(async () => [
        ...getUsedIcons(legacyPages, component),
        ...(await getScannedIcons(app, { components: fields }, legacyPages)),
      ])

      // the fixture itself still yields the expected icons, so the comparison
      // above cannot pass because both sides are empty
      expect(legacy.icons).toStrictEqual(icons)

      const filtered = await capture(() =>
        getIconsToBundle(app, { component, scan: { components: fields } }),
      )

      expect(filtered).toStrictEqual(legacy)
    },
  )
})

describe('the standalone scan', () => {
  it('should keep the result of the scan without the elements of the pages', async () => {
    const app = createApp([
      {
        contentRendered:
          '<div><VPCustom icon="mdi:custom" /><VPIcon icon="mdi:used" /></div>',
        frontmatter: { icon: 'mdi:frontmatter' },
      },
    ])
    const legacyPages = app.pages.map((page) => getPageElements(page))

    await expect(
      getScannedIcons(app, { components: ['VPCustom.icon'] }),
    ).resolves.toStrictEqual(
      await getScannedIcons(
        app,
        { components: ['VPCustom.icon'] },
        legacyPages,
      ),
    )
  })

  it('should not parse the contents without any scanned component', async () => {
    const parseHTML = vi.spyOn(cheerio, 'parseHTML')
    const app = createApp([
      { contentRendered: '<p><VPIcon icon="mdi:used" /></p>' },
    ])

    await expect(
      getScannedIcons(app, {
        frontmatter: [],
        components: ['VPCustom.icon'],
      }),
    ).resolves.toStrictEqual([])
    expect(parseHTML).not.toHaveBeenCalled()

    parseHTML.mockRestore()
  })

  it('should not parse the contents when every component field is invalid', async () => {
    const parseHTML = vi.spyOn(cheerio, 'parseHTML')
    const app = createApp([{ contentRendered: '<div><p>Text</p></div>' }])

    await expect(
      getScannedIcons(app, { frontmatter: [], components: ['VPCustom'] }),
    ).resolves.toStrictEqual([])
    expect(parseHTML).not.toHaveBeenCalled()

    parseHTML.mockRestore()
  })
})

describe(getIconsToBundle, () => {
  it('should parse only the contents that may hold an icon', async () => {
    const parseHTML = vi.spyOn(cheerio, 'parseHTML')
    const app = createApp([
      { contentRendered: '<h1>Title</h1><p>Text</p>' },
      {
        contentRendered: '<p><VPIcon icon="mdi:a" /></p>',
        template: '<VPCustom icon="mdi:b" />',
      },
    ])

    await expect(
      getIconsToBundle(app, {
        scan: { frontmatter: [], components: ['VPCustom.icon'] },
      }),
    ).resolves.toStrictEqual(['mdi:a', 'mdi:b'])

    // the rendered content and the template block of the second page are
    // parsed once, and the first page is not parsed at all
    expect(parseHTML).toHaveBeenCalledTimes(2)

    parseHTML.mockRestore()
  })
})
