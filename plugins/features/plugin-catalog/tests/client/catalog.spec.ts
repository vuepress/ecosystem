import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { TestClientOptions } from '@vuepress/test-utils/client'
import { createTestClient, getRoutesState } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import Catalog from '../../src/client/components/Catalog.js'
import catalogClientConfig from '../../src/client/config.js'
import { defineCatalogInfoGetter } from '../../src/client/index.js'
import { catalogPlugin } from '../../src/node/index.js'

// Render the `Catalog` component with the given props.
//
// The route meta of the generated catalog items is mutated right after the test
// client is created, because the test client's `routes` option does not accept
// route meta.
const renderCatalog = async (
  props: Record<string, unknown>,
  {
    metas = {},
    ...options
  }: TestClientOptions & { metas?: Record<string, Record<string, unknown>> },
): Promise<string> => {
  const CatalogProbe = defineComponent({
    name: 'CatalogProbe',
    setup: (): (() => VNode) => () => h(Catalog, props),
  })

  const client = await createTestClient({
    clientConfigs: [catalogClientConfig],
    rootComponent: CatalogProbe,
    ...options,
  })

  const { routes } = getRoutesState()

  for (const [path, meta] of Object.entries(metas))
    Object.assign(routes[path].meta, meta)

  return client.renderToString()
}

const site = {
  locales: {
    '/': { lang: 'en-US', title: 'My Site' },
    '/zh/': { lang: 'zh-CN', title: '我的站点' },
  },
  title: 'My Site',
}

// Assert that the given paths are rendered in the given order.
const assertOrdered = (html: string, paths: string[]): void => {
  const positions = paths.map((path) => html.indexOf(`href="${path}"`))

  expect(positions.every((position) => position >= 0)).toBe(true)
  expect([...positions].sort((a, b) => a - b)).toStrictEqual(positions)
}

describe('catalog component', () => {
  it('should render the catalog items of the current page', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin({ locales: { '/': { title: 'My Catalog' } } })],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          {
            metas: {
              '/guide/a/': { title: 'A' },
              '/guide/a/c/': { title: 'C' },
              '/guide/b/': { title: 'B' },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: { '/guide/a/': {}, '/guide/a/c/': {}, '/guide/b/': {} },
            site,
          },
        )

        // the title comes from the Node locale define
        expect(html).toContain('My Catalog')
        expect(html).toContain('vp-catalog-list deep')
        // links point at the route path of the item
        expect(html).toContain('href="/guide/a/"')
        expect(html).toContain('href="/guide/b/"')
        // anchors point at an id derived from the route path
        expect(html).toContain('id="catalog-guide-a"')
        expect(html).toContain('href="#catalog-guide-a"')
        // the grandchild is nested under its parent
        expect(html).toContain('id="catalog-guide-a-c"')
        expect(html).toContain('href="#catalog-guide-a-c"')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should generate a unique anchor id for items with the same title', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          {
            metas: {
              '/guide/a/': { title: 'Overview' },
              '/guide/a/x/': { title: 'X' },
              '/guide/b/': { title: 'Overview' },
              '/guide/b/y/': { title: 'Y' },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: {
              '/guide/a/': {},
              '/guide/a/x/': {},
              '/guide/b/': {},
              '/guide/b/y/': {},
            },
            site,
          },
        )

        // the same title must not produce the same id twice
        expect(html).not.toContain('id="Overview"')
        expect(html.match(/id="catalog-guide-a"/gu)).toHaveLength(1)
        expect(html.match(/id="catalog-guide-b"/gu)).toHaveLength(1)
        // the anchors point at the ids of their own items
        expect(html.match(/href="#catalog-guide-a"/gu)).toHaveLength(1)
        expect(html.match(/href="#catalog-guide-b"/gu)).toHaveLength(1)
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should render a unique id and a valid anchor for every item', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          {
            metas: {
              '/guide/a-b/': { title: 'Same Title' },
              '/guide/a-b/x/': { title: 'Same Title' },
              // the slug of this page collides with the slug of `/guide/a-b/`
              '/guide/a.b/': { title: 'Other Title' },
              // the slug of this page collides with the suffixed id of
              // `/guide/a-b/`
              '/guide/a-b-2/': { title: 'Same Title' },
              '/guide/b/': { title: 'Same Title' },
              '/guide/b/x/': { title: 'Same Title' },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: {
              '/guide/a-b/': {},
              '/guide/a-b/x/': {},
              '/guide/a.b/': {},
              '/guide/a-b-2/': {},
              '/guide/b/': {},
              '/guide/b/x/': {},
            },
            site,
          },
        )

        const ids = [...html.matchAll(/\sid="(?<id>[^"]+)"/gu)].map(
          (match) => match[1],
        )

        // ids come from the page path, not from the title
        expect(ids).toContain('catalog-guide-a-b')
        expect(new Set(ids).size).toBe(ids.length)

        const anchorMatches = [
          ...html.matchAll(/<a [^>]*href="#(?<target>[^"]+)"[^>]*>/gu),
        ]

        // both the top level and the child level are anchored
        expect(anchorMatches).toHaveLength(6)

        for (const [tag = '', target = ''] of anchorMatches) {
          // every anchor points at an existing id
          expect(ids).toContain(target)
          // the decorative anchor is hidden from assistive technologies
          expect(tag).toContain('aria-hidden="true"')
        }
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should exclude the items of the other locales and the 404 page', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' }, '/zh/': { lang: 'zh-CN' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          {
            metas: {
              '/404.html': { title: 'Not Found' },
              '/a/': { title: 'A' },
              '/zh/': { title: 'Zh' },
            },
            page: { path: '/', title: 'Home' },
            routes: { '/a/': {}, '/zh/': {} },
            site,
          },
        )

        expect(html).toContain('href="/a/"')
        expect(html).not.toContain('href="/zh/"')
        expect(html).not.toContain('/404.html')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should render the locale title of the current route', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' }, '/zh/': { lang: 'zh-CN' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          {
            metas: { '/zh/guide/a/': { title: 'A' } },
            page: { path: '/zh/guide/', title: '指南' },
            routes: { '/zh/guide/a/': {} },
            site,
          },
        )

        expect(html).toContain('目录')
        expect(html).not.toContain('Catalog')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should show the empty hint when there is no catalog item', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          {},
          { page: { path: '/guide/', title: 'Guide' }, site },
        )

        expect(html).toContain('vp-empty-catalog')
        expect(html).toContain('No catalog')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should hide the heading when the option is enabled', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          { hideHeading: true },
          {
            metas: { '/guide/a/': { title: 'A' } },
            page: { path: '/guide/', title: 'Guide' },
            routes: { '/guide/a/': {} },
            site,
          },
        )

        expect(html).not.toContain('vp-catalog-main-title')
        expect(html).toContain('href="/guide/a/"')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should only render the items within the given base and max level', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const html = await renderCatalog(
          { base: '/other/', level: 1 },
          {
            metas: {
              '/other/a/': { title: 'A' },
              '/other/a/c/': { title: 'C' },
              '/guide/': { title: 'G' },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: { '/other/a/': {}, '/other/a/c/': {}, '/guide/': {} },
            site,
          },
        )

        expect(html).toContain('href="/other/a/"')
        expect(html).not.toContain('href="/guide/"')
        // level 1 excludes the grandchild
        expect(html).not.toContain('catalog-other-a-c')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should use the client defined info getter', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const ContentProbe = defineComponent({
          name: 'ContentProbe',
          setup: (): (() => VNode) => () =>
            h('span', { class: 'custom-content' }, 'Custom content'),
        })

        defineCatalogInfoGetter((meta) => ({
          title: String(meta.custom),
          order: meta.order as number | undefined,
          content: meta.content as Component | undefined,
        }))

        const html = await renderCatalog(
          {},
          {
            metas: {
              '/guide/a/': {
                content: ContentProbe,
                custom: 'Custom A',
                order: 2,
              },
              '/guide/b/': { custom: 'Custom B', order: 1 },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: { '/guide/a/': {}, '/guide/b/': {} },
            site,
          },
        )

        // the default getter reads `meta.title`, which is absent here
        expect(html).toContain('Custom B')
        expect(html).not.toContain('vp-empty-catalog')

        // the documented `order` is honoured
        assertOrdered(html, ['/guide/b/', '/guide/a/'])

        // the documented `content` is rendered instead of the title
        expect(html).toContain('custom-content')
        expect(html).not.toContain('Custom A')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should sort the items by order as documented', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        defineCatalogInfoGetter((meta) => ({
          title: String(meta.title),
          order: meta.order as number | undefined,
        }))

        const html = await renderCatalog(
          {},
          {
            metas: {
              '/guide/no-1/': { title: 'NoOrder-1' },
              '/guide/p1/': { order: 1, title: 'P1' },
              '/guide/p2/': { order: 2, title: 'P2' },
              '/guide/n10/': { order: -10, title: 'N-10' },
              '/guide/n1/': { order: -1, title: 'N-1' },
              '/guide/no-2/': { title: 'NoOrder-2' },
            },
            page: { path: '/guide/', title: 'Guide' },
            routes: {
              '/guide/no-1/': {},
              '/guide/p1/': {},
              '/guide/p2/': {},
              '/guide/n10/': {},
              '/guide/n1/': {},
              '/guide/no-2/': {},
            },
            site,
          },
        )

        // every catalog item is rendered
        expect(html).not.toContain('vp-empty-catalog')

        // positive orders ascending, then pages without an order, then
        // negative orders ascending
        assertOrdered(html, [
          '/guide/p1/',
          '/guide/p2/',
          '/guide/no-1/',
          '/guide/no-2/',
          '/guide/n10/',
          '/guide/n1/',
        ])
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should build the tree and keep the order for many pages across locales', async () => {
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US' },
        '/ja/': { lang: 'ja' },
        '/zh/': { lang: 'zh-CN' },
      },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        defineCatalogInfoGetter((meta) => ({
          title: String(meta.title),
          order: meta.order as number | undefined,
        }))

        const metas: Record<string, Record<string, unknown>> = {}
        const routes: Record<string, Record<string, unknown>> = {}

        // 50 parents with a distinct order, each of them with 2 children
        for (let index = 1; index <= 50; index += 1) {
          const parentPath = `/p${index}/`

          routes[parentPath] = {}
          // a reversed order, so the catalog has to sort them ascending
          metas[parentPath] = { order: 51 - index, title: `Parent ${index}` }

          for (let child = 1; child <= 2; child += 1) {
            routes[`${parentPath}c${child}/`] = {}
            metas[`${parentPath}c${child}/`] = {
              title: `Child ${index}-${child}`,
            }
          }
        }

        // 30 pages of a simplified Chinese locale and 20 of a Japanese one, which
        // must stay out of the catalog of the root locale
        for (let index = 1; index <= 15; index += 1) {
          routes[`/zh/p${index}/`] = {}
          metas[`/zh/p${index}/`] = { title: `中文 ${index}` }
          routes[`/zh/p${index}/c1/`] = {}
          metas[`/zh/p${index}/c1/`] = { title: `中文子 ${index}` }
        }

        for (let index = 1; index <= 20; index += 1) {
          routes[`/ja/p${index}/`] = {}
          metas[`/ja/p${index}/`] = { title: `日本語 ${index}` }
        }

        const html = await renderCatalog(
          {},
          {
            metas,
            page: { path: '/', title: 'Home' },
            routes,
            site: {
              locales: {
                '/': { lang: 'en-US', title: 'My Site' },
                '/ja/': { lang: 'ja', title: '私のサイト' },
                '/zh/': { lang: 'zh-CN', title: '我的站点' },
              },
              title: 'My Site',
            },
          },
        )

        // 150 pages of the root locale are catalogued
        expect(html.match(/class="vp-catalog-item"/gu)).toHaveLength(50)
        expect(html.match(/class="vp-child-catalog"/gu)).toHaveLength(100)
        expect(html).toContain('vp-catalog-list deep')
        expect(html).not.toContain('vp-empty-catalog')

        // none of the 50 pages of the other locales shows up
        expect(html).not.toContain('href="/zh/')
        expect(html).not.toContain('href="/ja/')

        const orderedParents = Array.from(
          { length: 50 },
          (_, index) => 50 - index,
        )
        const parentPositions = orderedParents.map((index) =>
          html.indexOf(`href="/p${index}/"`),
        )

        expect(parentPositions.every((position) => position >= 0)).toBe(true)
        // ascending order, even though the routes are declared in reverse
        expect([...parentPositions].sort((a, b) => a - b)).toStrictEqual(
          parentPositions,
        )

        const parentEnds = [...parentPositions.slice(1), html.length]

        // every child is rendered inside the item of its own parent
        orderedParents.forEach((index, position) => {
          const segment = html.slice(
            parentPositions[position],
            parentEnds[position],
          )

          expect(segment).toContain(`href="/p${index}/c1/"`)
          expect(segment).toContain(`href="/p${index}/c2/"`)
        })
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should nest every grand child under its own child', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        defineCatalogInfoGetter((meta) => ({ title: String(meta.title) }))

        const metas: Record<string, Record<string, unknown>> = {}
        const routes: Record<string, Record<string, unknown>> = {}

        const parents = [1, 2, 3, 4, 5, 6]
        const children = ['a', 'b', 'c']
        const grandChildren = ['g1', 'g2']

        parents.forEach((parent) => {
          routes[`/q${parent}/`] = {}
          metas[`/q${parent}/`] = { title: `Parent ${parent}` }

          children.forEach((child) => {
            routes[`/q${parent}/${child}/`] = {}
            // the title decides the order of the children
            metas[`/q${parent}/${child}/`] = { title: child.toUpperCase() }

            grandChildren.forEach((grandChild) => {
              routes[`/q${parent}/${child}/${grandChild}/`] = {}
              metas[`/q${parent}/${child}/${grandChild}/`] = {
                title: grandChild.toUpperCase(),
              }
            })
          })
        })

        const html = await renderCatalog(
          {},
          { metas, page: { path: '/', title: 'Home' }, routes, site },
        )

        expect(html.match(/class="vp-catalog-item"/gu)).toHaveLength(6)
        expect(html.match(/class="vp-child-catalog"/gu)).toHaveLength(18)
        expect(html.match(/vp-sub-catalog-link/gu)).toHaveLength(36)

        const parentPositions = parents.map((parent) =>
          html.indexOf(`href="/q${parent}/"`),
        )

        expect(parentPositions.every((position) => position >= 0)).toBe(true)

        const parentEnds = [...parentPositions.slice(1), html.length]

        parents.forEach((parent, position) => {
          const segment = html.slice(
            parentPositions[position],
            parentEnds[position],
          )
          const childPositions = children.map((child) =>
            segment.indexOf(`href="/q${parent}/${child}/"`),
          )

          expect(
            childPositions.every((childPosition) => childPosition >= 0),
          ).toBe(true)

          const childEnds = [...childPositions.slice(1), segment.length]

          // every grand child is rendered inside the item of its own child
          childPositions.forEach((childPosition, childIndex) => {
            const childSegment = segment.slice(
              childPosition,
              childEnds[childIndex],
            )
            const child = children[childIndex]

            expect(childSegment).toContain(`href="/q${parent}/${child}/g1/"`)
            expect(childSegment).toContain(`href="/q${parent}/${child}/g2/"`)
          })
        })
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })
})
