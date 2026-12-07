// @vitest-environment happy-dom
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import {
  createTestClient,
  createTestRoute,
  getRoutesState,
} from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick, ref } from 'vue'

import Catalog from '../../src/client/components/Catalog.js'
import catalogClientConfig from '../../src/client/config.js'
import { catalogPlugin } from '../../src/node/index.js'

const site = {
  locales: { '/': { lang: 'en-US', title: 'My Site' } },
  title: 'My Site',
}

const createProbe = (
  getProps: () => Record<string, unknown>,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'CatalogProbe',
    setup: (): (() => VNode) => () => h(Catalog, getProps()),
  })

describe('catalog component reactivity', () => {
  it('should not duplicate child items when the catalog is recomputed', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const base = ref<string | undefined>('/guide/')

        const client = await createTestClient({
          clientConfigs: [catalogClientConfig],
          page: { path: '/guide/', title: 'Guide' },
          rootComponent: createProbe(() => ({ base: base.value })),
          routes: {
            '/guide/': {},
            '/guide/a/': {},
            '/guide/a/x/': {},
            '/guide/a/y/': {},
          },
          site,
        })

        const { routes } = getRoutesState()

        Object.assign(routes['/guide/a/'].meta, { title: 'A' })
        Object.assign(routes['/guide/a/x/'].meta, { title: 'X' })
        Object.assign(routes['/guide/a/y/'].meta, { title: 'Y' })

        const wrapper = await client.mount()

        try {
          expect(wrapper.findAll('.vp-catalog-item')).toHaveLength(1)
          expect(wrapper.findAll('.vp-child-catalog')).toHaveLength(2)

          // an equivalent base still re-evaluates the catalog data
          base.value = '/guide'
          await nextTick()

          expect(wrapper.findAll('.vp-catalog-item')).toHaveLength(1)
          expect(wrapper.findAll('.vp-child-catalog')).toHaveLength(2)

          // a different base changes the item set, and switching back must not
          // resurrect the children of the previous evaluations
          base.value = '/guide/a'
          await nextTick()

          expect(wrapper.findAll('.vp-catalog-item')).toHaveLength(2)
          expect(wrapper.findAll('.vp-child-catalog')).toHaveLength(0)

          base.value = '/guide/'
          await nextTick()

          expect(wrapper.findAll('.vp-catalog-item')).toHaveLength(1)
          expect(wrapper.findAll('.vp-child-catalog')).toHaveLength(2)
        } finally {
          wrapper.unmount()
        }
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should update the catalog when the routes change', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' } },
      plugins: [catalogPlugin()],
    })

    try {
      const restore = stubClientDefines(await collectClientDefines(app))

      try {
        const client = await createTestClient({
          clientConfigs: [catalogClientConfig],
          page: { path: '/guide/', title: 'Guide' },
          rootComponent: createProbe(() => ({})),
          routes: { '/guide/': {}, '/guide/a/': {} },
          site,
        })

        const { routes } = getRoutesState()

        Object.assign(routes['/guide/a/'].meta, { title: 'A' })

        const wrapper = await client.mount()

        try {
          expect(wrapper.html()).toContain('href="/guide/a/"')
          expect(wrapper.html()).not.toContain('href="/guide/b/"')

          // routes are replaced as a whole by the client on HMR
          client.clientData.routes.value = {
            '/guide/': client.clientData.routes.value['/guide/'],
            '/guide/b/': createTestRoute('/guide/b/', {
              meta: { title: 'B' },
            }),
          }
          await nextTick()

          // the added item shows up and the removed one disappears
          expect(wrapper.html()).toContain('href="/guide/b/"')
          expect(wrapper.html()).not.toContain('href="/guide/a/"')
        } finally {
          wrapper.unmount()
        }
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })
})
