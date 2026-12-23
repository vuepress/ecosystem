import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'
import {
  RouteLink,
  usePageData,
  useRouteLocale,
  useSiteLocaleData,
  useUpdateHead,
  withBase,
} from 'vuepress/client'

import { createTestClient, setSsr } from '../../src/client/createTestClient.js'
import { renderVuePress } from '../../src/client/renderVuePress.js'

const getSsrFlag = (): unknown =>
  (globalThis as Record<string, unknown>).__VUEPRESS_SSR__

const Probe = defineComponent({
  name: 'Probe',
  setup() {
    const page = usePageData()
    const routeLocale = useRouteLocale()
    const siteLocale = useSiteLocaleData()

    return (): VNode =>
      h('div', { class: 'probe' }, [
        h('span', { class: 'title' }, page.value.title),
        h('span', { class: 'locale' }, routeLocale.value),
        h('span', { class: 'site' }, siteLocale.value.title),
        h('span', { class: 'base' }, withBase('/foo/')),
      ])
  },
})

const SsrProbe = defineComponent({
  name: 'SsrProbe',
  setup: (): (() => VNode) => () =>
    h('span', { class: 'ssr' }, String(getSsrFlag())),
})

// A gate lets a test hold an async enhance hook open and release it later, so
// that two renders can overlap deterministically.
const createEnhanceGate = (): {
  enhance: () => Promise<void>
  release: () => void
  started: Promise<void>
} => {
  let releaseGate!: () => void
  const gate = new Promise<void>((resolve) => {
    releaseGate = resolve
  })
  let markStarted!: () => void
  const started = new Promise<void>((resolve) => {
    markStarted = resolve
  })

  return {
    enhance: async (): Promise<void> => {
      markStarted()

      await gate
    },
    release: releaseGate,
    started,
  }
}

describe(renderVuePress, () => {
  it('should render the component with client data', async () => {
    const html = await renderVuePress({
      content: Probe,
      page: { path: '/', title: 'Home' },
      site: { title: 'My Site' },
    })

    expect(html).toContain('<span class="title">Home</span>')
    expect(html).toContain('<span class="site">My Site</span>')
  })

  it('should apply the vuepress defines', async () => {
    const html = await renderVuePress({ content: Probe })

    expect(html).toContain('<span class="base">/foo/</span>')
  })

  it('should resolve the locale from the route path', async () => {
    const html = await renderVuePress({
      content: Probe,
      page: { path: '/zh/', title: '首页' },
      site: {
        locales: {
          '/': { lang: 'en-US', title: 'My Site' },
          '/zh/': { lang: 'zh-CN', title: '我的站点' },
        },
        title: 'My Site',
      },
    })

    expect(html).toContain('<span class="locale">/zh/</span>')
    expect(html).toContain('<span class="site">我的站点</span>')
  })

  it('should render string content as HTML', async () => {
    const html = await renderVuePress({ content: '<h1>Content</h1>' })

    expect(html).toContain('<h1>Content</h1>')
  })

  it('should render the given root component directly', async () => {
    const Root = defineComponent({
      name: 'Root',
      setup: (): (() => VNode) => () => h('p', { class: 'root' }, 'Root'),
    })

    const html = await renderVuePress({
      content: '<p>page</p>',
      rootComponent: Root,
    })

    expect(html).toContain('<p class="root">Root</p>')
    expect(html).not.toContain('<p>page</p>')
  })

  it('should render the layout', async () => {
    const Layout = defineComponent({
      name: 'Layout',
      setup: (): (() => VNode) => () =>
        h('div', { class: 'my-layout' }, 'Layout'),
    })

    const html = await renderVuePress({
      content: Probe,
      layouts: { Layout },
    })

    expect(html).toContain('<div class="my-layout">Layout</div>')
  })

  it('should apply the client configs', async () => {
    const setup = (): void => {}

    const RootComponent = defineComponent({
      name: 'RootComponent',
      setup: (): (() => VNode) => () =>
        h('div', { class: 'root-component' }, 'RootComponent'),
    })

    const html = await renderVuePress({
      clientConfigs: [{ rootComponents: [RootComponent], setup }],
      content: Probe,
    })

    expect(html).toContain('<div class="root-component">RootComponent</div>')
  })

  it('should register the enhanced components of the client configs', async () => {
    const Enhanced = defineComponent({
      name: 'Enhanced',
      setup: (): (() => VNode) => () =>
        h('span', { class: 'enhanced' }, 'Enhanced'),
    })

    const Layout = defineComponent({
      name: 'Layout',
      setup: (): (() => VNode) => () =>
        h('div', { class: 'my-layout' }, [h(Enhanced)]),
    })

    const html = await renderVuePress({
      clientConfigs: [
        {
          enhance: ({ app }): void => {
            app.component('Enhanced', Enhanced)
          },
        },
      ],
      content: Probe,
      layouts: { Layout },
    })

    expect(html).toContain('<span class="enhanced">Enhanced</span>')
  })

  it('should restore the SSR flag after rendering', async () => {
    setSsr(false)

    await renderVuePress({ content: '<p>Hello</p>' })

    expect(getSsrFlag()).toBe(false)
  })

  it('should restore the previous SSR flag value', async () => {
    setSsr(true)

    try {
      await renderVuePress({ content: '<p>Hello</p>' })

      expect(getSsrFlag()).toBe(true)
    } finally {
      setSsr(false)
    }
  })

  it('should restore the SSR flag when rendering throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    setSsr(false)

    const Broken = defineComponent({
      name: 'Broken',
      setup() {
        throw new Error('render failed')
      },
    })

    try {
      await expect(renderVuePress({ content: Broken })).rejects.toThrow(
        'render failed',
      )

      expect(getSsrFlag()).toBe(false)
    } finally {
      warn.mockRestore()
    }
  })

  it('should restore the SSR flag when an enhance hook throws', async () => {
    setSsr(false)

    const client = await createTestClient({
      clientConfigs: [
        {
          enhance: (): Promise<void> =>
            Promise.reject(new Error('enhance failed')),
        },
      ],
      content: '<p>Hello</p>',
    })

    await expect(client.renderToString()).rejects.toThrow('enhance failed')

    expect(getSsrFlag()).toBe(false)
  })

  it('should delete the SSR flag when it is not set before rendering', async () => {
    delete (globalThis as Record<string, unknown>).__VUEPRESS_SSR__

    try {
      await renderVuePress({ content: '<p>Hello</p>' })

      expect('__VUEPRESS_SSR__' in globalThis).toBe(false)
    } finally {
      setSsr(false)
    }
  })

  it('should keep the SSR flag until every concurrent render finishes', async () => {
    setSsr(false)

    const firstGate = createEnhanceGate()
    const secondGate = createEnhanceGate()

    const firstClient = await createTestClient({
      clientConfigs: [{ enhance: firstGate.enhance }],
      rootComponent: SsrProbe,
    })
    const secondClient = await createTestClient({
      clientConfigs: [{ enhance: secondGate.enhance }],
      rootComponent: SsrProbe,
    })

    const first = firstClient.renderToString()
    const second = secondClient.renderToString()

    try {
      await Promise.all([firstGate.started, secondGate.started])

      firstGate.release()

      await expect(first).resolves.toContain('<span class="ssr">true</span>')

      // The flag is still needed by the second render.
      expect(getSsrFlag()).toBe(true)

      secondGate.release()

      await expect(second).resolves.toContain('<span class="ssr">true</span>')

      // The last render restores the value captured before the first one.
      expect(getSsrFlag()).toBe(false)
    } finally {
      firstGate.release()
      secondGate.release()
      await Promise.allSettled([first, second])
      setSsr(false)
    }
  })

  it('should keep the SSR flag until a failed concurrent render finishes', async () => {
    setSsr(false)

    const failingGate = createEnhanceGate()
    const passingGate = createEnhanceGate()

    const failingClient = await createTestClient({
      clientConfigs: [
        {
          enhance: async (): Promise<void> => {
            await failingGate.enhance()

            throw new Error('enhance failed')
          },
        },
      ],
      rootComponent: SsrProbe,
    })
    const passingClient = await createTestClient({
      clientConfigs: [{ enhance: passingGate.enhance }],
      rootComponent: SsrProbe,
    })

    const failing = failingClient.renderToString()
    const passing = passingClient.renderToString()

    try {
      await Promise.all([failingGate.started, passingGate.started])

      failingGate.release()

      await expect(failing).rejects.toThrow('enhance failed')

      // The other render still needs the flag.
      expect(getSsrFlag()).toBe(true)

      passingGate.release()

      await expect(passing).resolves.toContain('<span class="ssr">true</span>')

      expect(getSsrFlag()).toBe(false)
    } finally {
      failingGate.release()
      passingGate.release()
      await Promise.allSettled([failing, passing])
      setSsr(false)
    }
  })

  it('should provide a working RouteLink', async () => {
    const Link = defineComponent({
      name: 'Link',
      setup: (): (() => VNode) => () =>
        h(RouteLink, { to: '/other/' }, () => 'Other'),
    })

    const html = await renderVuePress({ content: Link })

    expect(html).toContain('href="/other/"')
  })
})

describe(createTestClient, () => {
  it('should update the page data on navigation', async () => {
    const client = await createTestClient({
      content: Probe,
      page: { path: '/', title: 'Home' },
      routes: {
        '/other/': { component: Probe, pageData: { title: 'Other' } },
      },
    })

    await expect(client.renderToString()).resolves.toContain(
      '<span class="title">Home</span>',
    )

    await client.router.push('/other/')

    await expect(client.renderToString()).resolves.toContain(
      '<span class="title">Other</span>',
    )
  })

  it('should keep the component and page data of the route of the current path', async () => {
    const Guide = defineComponent({
      name: 'Guide',
      setup: (): (() => VNode) => () => h('span', { class: 'guide' }, 'Guide'),
    })

    const client = await createTestClient({
      route: '/guide/',
      routes: {
        '/': { component: Probe, pageData: { title: 'Home' } },
        '/guide/': {
          component: Guide,
          pageData: { title: 'Guide' },
        },
      },
    })

    expect(client.clientData.pageData.value.title).toBe('Guide')
    await expect(client.renderToString()).resolves.toContain(
      '<span class="guide">Guide</span>',
    )
  })

  it('should preserve the page data and meta of the route of the current path', async () => {
    const client = await createTestClient({
      route: '/guide/',
      routes: {
        '/guide/': {
          component: Probe,
          pageData: {
            title: 'Guide',
            lang: 'zh-CN',
            frontmatter: { description: 'Guide description' },
            filePathRelative: 'guide/README.md',
          },
          meta: { requiresAuth: true },
        },
      },
    })

    expect(client.router.currentRoute.value.meta.requiresAuth).toBe(true)
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      lang: 'zh-CN',
      path: '/guide/',
      frontmatter: { description: 'Guide description' },
      filePathRelative: 'guide/README.md',
    })
  })

  it('should apply explicit content and page options over the route of the current path', async () => {
    const Override = defineComponent({
      name: 'Override',
      setup: (): (() => VNode) => () =>
        h('span', { class: 'override' }, 'Override'),
    })

    const client = await createTestClient({
      content: Override,
      page: {
        data: { filePathRelative: 'guide/override.md' },
        frontmatter: { description: 'Overridden' },
        title: 'Overridden',
      },
      route: '/guide/',
      routes: {
        '/guide/': {
          component: Probe,
          pageData: {
            title: 'Guide',
            lang: 'zh-CN',
            frontmatter: { description: 'Guide' },
            filePathRelative: 'guide/README.md',
            custom: 'kept',
          },
          meta: { requiresAuth: true },
        },
      },
    })

    expect(client.router.currentRoute.value.meta.requiresAuth).toBe(true)
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Overridden',
      lang: 'zh-CN',
      frontmatter: { description: 'Overridden' },
      filePathRelative: 'guide/override.md',
      custom: 'kept',
    })
    await expect(client.renderToString()).resolves.toContain(
      '<span class="override">Override</span>',
    )
  })

  it('should prefer the route of the current path over a redirect', async () => {
    const client = await createTestClient({
      redirects: { '/old/': '/new/' },
      route: '/old/',
      routes: {
        '/old/': { pageData: { title: 'Old' } },
        '/new/': { pageData: { title: 'New' } },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/old/')
    expect(client.clientData.pageData.value.title).toBe('Old')
  })

  it('should follow the redirect of the initial route when no content or page is given', async () => {
    const client = await createTestClient({
      redirects: { '/old/': '/new/' },
      route: '/old/',
      routes: {
        '/new/': { component: Probe, pageData: { title: 'New' } },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/new/')
    expect(client.clientData.pageData.value.title).toBe('New')
    await expect(client.renderToString()).resolves.toContain(
      '<span class="title">New</span>',
    )
  })

  it('should render explicit content on a redirect path', async () => {
    const client = await createTestClient({
      content: '<p>Local content</p>',
      redirects: { '/old/': '/new/' },
      route: '/old/',
      routes: {
        '/new/': { pageData: { title: 'New' } },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/old/')
    await expect(client.renderToString()).resolves.toContain(
      '<p>Local content</p>',
    )
  })

  it('should resolve a decoded current path to an encoded route key', async () => {
    const Guide = defineComponent({
      name: 'Guide',
      setup: (): (() => VNode) => () => h('span', { class: 'guide' }, 'Guide'),
    })

    const client = await createTestClient({
      route: '/指南/',
      routes: {
        '/%E6%8C%87%E5%8D%97/': {
          component: Guide,
          pageData: { title: 'Guide' },
        },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/%E6%8C%87%E5%8D%97/')
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/%E6%8C%87%E5%8D%97/',
    })
    expect(client.clientData.routes.value['/指南/']).toBeUndefined()
    await expect(client.renderToString()).resolves.toContain(
      '<span class="guide">Guide</span>',
    )
  })

  it('should resolve a pushed decoded path to an encoded route key', async () => {
    const Guide = defineComponent({
      name: 'Guide',
      setup: (): (() => VNode) => () => h('span', { class: 'guide' }, 'Guide'),
    })

    const client = await createTestClient({
      route: '/',
      routes: {
        '/': { component: Probe, pageData: { title: 'Home' } },
        '/%E6%8C%87%E5%8D%97/': {
          component: Guide,
          pageData: { title: 'Guide' },
        },
      },
    })

    await client.router.push('/指南/')

    expect(client.router.currentRoute.value.path).toBe('/%E6%8C%87%E5%8D%97/')
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/%E6%8C%87%E5%8D%97/',
    })
    expect(client.clientData.routes.value['/指南/']).toBeUndefined()
    await expect(client.renderToString()).resolves.toContain(
      '<span class="guide">Guide</span>',
    )
  })

  it('should keep a decoded route key for a decoded current path', async () => {
    const Guide = defineComponent({
      name: 'Guide',
      setup: (): (() => VNode) => () => h('span', { class: 'guide' }, 'Guide'),
    })

    const client = await createTestClient({
      route: '/指南/',
      routes: {
        '/指南/': {
          component: Guide,
          pageData: { title: 'Guide' },
        },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/指南/')
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/指南/',
    })
    await expect(client.renderToString()).resolves.toContain(
      '<span class="guide">Guide</span>',
    )
  })

  it('should follow a redirect whose key is encoded', async () => {
    const client = await createTestClient({
      redirects: { '/%E6%97%A7/': '/new/' },
      route: '/旧/',
      routes: {
        '/new/': { component: Probe, pageData: { title: 'New' } },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/new/')
    expect(client.clientData.pageData.value.title).toBe('New')
    await expect(client.renderToString()).resolves.toContain(
      '<span class="title">New</span>',
    )
  })

  it('should normalize the current path when injecting a route', async () => {
    const client = await createTestClient({
      content: '<p>Normalized</p>',
      route: '/guide',
    })

    expect(client.router.currentRoute.value.path).toBe('/guide.html')
    expect(client.clientData.pageData.value.path).toBe('/guide.html')
    await expect(client.renderToString()).resolves.toContain(
      '<p>Normalized</p>',
    )
  })

  it('should always force the page data path to the current route', async () => {
    const client = await createTestClient({
      route: '/guide/',
      routes: {
        '/guide/': {
          component: Probe,
          pageData: { title: 'Guide', path: '/stale-guide/' },
        },
        '/other/': {
          component: Probe,
          pageData: { title: 'Other', path: '/stale-other/' },
        },
      },
    })

    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/guide/',
    })

    await client.router.push('/other/')

    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Other',
      path: '/other/',
    })

    await client.router.push('/guide/')

    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/guide/',
    })
  })

  it('should ignore undefined values in explicit page data', async () => {
    const client = await createTestClient({
      page: {
        data: {
          custom: undefined,
          extra: 'added',
          filePathRelative: undefined,
        },
        lang: undefined,
        title: undefined,
      },
      route: '/guide/',
      routes: {
        '/guide/': {
          pageData: {
            title: 'Guide',
            lang: 'zh-CN',
            frontmatter: { description: 'Guide description' },
            filePathRelative: 'guide/README.md',
            custom: 'kept',
          },
        },
      },
    })

    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      lang: 'zh-CN',
      frontmatter: { description: 'Guide description' },
      filePathRelative: 'guide/README.md',
      custom: 'kept',
      extra: 'added',
      path: '/guide/',
    })
  })

  it('should preserve the default title of an existing route without page data', async () => {
    const client = await createTestClient({
      route: '/guide/',
      routes: {
        '/guide/': { component: Probe },
        '/other/': { component: Probe, pageData: { title: 'Other' } },
      },
    })

    expect(client.clientData.pageData.value).toMatchObject({
      title: '/guide/',
      path: '/guide/',
    })

    await client.router.push('/other/')

    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Other',
      path: '/other/',
    })

    await client.router.push('/guide/')

    expect(client.clientData.pageData.value).toMatchObject({
      title: '/guide/',
      path: '/guide/',
    })
  })

  it('should apply explicit page data to an existing route without page data', async () => {
    const client = await createTestClient({
      page: { data: { custom: 'added' } },
      route: '/guide/',
      routes: {
        '/guide/': { component: Probe },
      },
    })

    expect(client.clientData.pageData.value).toMatchObject({
      custom: 'added',
      title: '/guide/',
      path: '/guide/',
    })
  })

  it('should resolve page data when the current path has query and hash', async () => {
    const client = await createTestClient({
      route: '/guide/?from=test#section',
      routes: {
        '/guide/': { component: Probe, pageData: { title: 'Guide' } },
      },
    })

    expect(client.router.currentRoute.value.path).toBe('/guide/')
    expect(client.router.currentRoute.value.fullPath).toBe(
      '/guide/?from=test#section',
    )
    expect(client.clientData.pageData.value).toMatchObject({
      title: 'Guide',
      path: '/guide/',
    })
    await expect(client.renderToString()).resolves.toContain(
      '<span class="title">Guide</span>',
    )
  })

  it('should remove query and hash from a generated page data path', async () => {
    const client = await createTestClient({
      content: '<p>Guide</p>',
      route: '/guide/?from=test#section',
    })

    expect(client.router.currentRoute.value.path).toBe('/guide/')
    expect(client.router.currentRoute.value.fullPath).toBe(
      '/guide/?from=test#section',
    )
    expect(client.clientData.pageData.value.path).toBe('/guide/')
    await expect(client.renderToString()).resolves.toContain('<p>Guide</p>')
  })

  it('should throw when redirects form a cycle', async () => {
    await expect(
      createTestClient({
        redirects: { '/a/': '/b/', '/b/': '/a/' },
        route: '/a/',
      }),
    ).rejects.toThrow('Redirect cycle detected: /a/ -> /b/ -> /a/')
  })

  it('should resolve a self-target redirect to a 404 page', async () => {
    const client = await createTestClient({
      redirects: { '/a/': '/a/' },
      route: '/a/',
    })

    expect(client.router.currentRoute.value.path).toBe('/a/')
    expect(client.clientData.pageData.value.title).toBe('404')
  })

  it('should resolve a self-target redirect with query and hash to a 404 page', async () => {
    const client = await createTestClient({
      redirects: { '/a/': '/a/' },
      route: '/a/?from=test#section',
    })

    expect(client.router.currentRoute.value.path).toBe('/a/')
    expect(client.router.currentRoute.value.fullPath).toBe(
      '/a/?from=test#section',
    )
    expect(client.clientData.pageData.value.title).toBe('404')
  })

  it('should not treat a normalized unresolved self target as a redirect cycle', async () => {
    const client = await createTestClient({
      redirects: { '/guide.html': '/guide.html' },
      route: '/guide',
    })

    expect(client.router.currentRoute.value.path).toBe('/guide.html')
    expect(client.clientData.pageData.value.title).toBe('404')
  })

  it('should throw when navigating into a redirect cycle', async () => {
    const client = await createTestClient({
      page: { title: 'Home' },
      redirects: { '/a/': '/b/', '/b/': '/a/' },
      route: '/',
    })

    client.router.onError(() => {})

    await expect(client.router.push('/a/')).rejects.toThrow(
      'Redirect cycle detected: /a/ -> /b/ -> /a/',
    )
  })

  it('should collect the head updates', async () => {
    const HeadProbe = defineComponent({
      name: 'HeadProbe',
      setup() {
        const updateHead = useUpdateHead()

        return (): VNode => h('button', { onClick: updateHead }, 'update')
      },
    })

    const client = await createTestClient({
      content: HeadProbe,
      page: {
        frontmatter: { description: 'A page' },
        path: '/',
        title: 'Home',
      },
    })

    expect(client.headUpdates).toHaveLength(0)

    client.updateHead()

    expect(client.headUpdates).toHaveLength(1)
    expect(JSON.stringify(client.headUpdates[0])).toContain('A page')
  })
})
