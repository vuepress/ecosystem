// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'
import { withoutScrollRestoration } from 'vuepress/client'

import { useActiveHeaderLinks } from '../../src/client/index.js'
import { activeHeaderLinksPlugin } from '../../src/node/index.js'

interface ScrollMetrics {
  scrollTop: number
  scrollHeight: number
  innerHeight: number
}

/**
 * Override the scroll metrics that the composable reads
 *
 * `happy-dom` returns `0` for all of them, so they have to be faked to make the
 * scroll position meaningful.
 *
 * The properties must stay writable: `vue-router` applies the hash of a route
 * change with `window.scrollTo()`, which assigns `scrollTop` again.
 */
const setScrollMetrics = ({
  scrollTop,
  scrollHeight,
  innerHeight,
}: ScrollMetrics): void => {
  for (const [target, key, value] of [
    [window, 'scrollY', scrollTop],
    [window, 'innerHeight', innerHeight],
    [document.documentElement, 'scrollTop', scrollTop],
    [document.documentElement, 'scrollHeight', scrollHeight],
    [document.body, 'scrollTop', 0],
    [document.body, 'scrollHeight', scrollHeight],
  ] as const) {
    Object.defineProperty(target, key, {
      configurable: true,
      value,
      writable: true,
    })
  }
}

/** Wait for the debounced scroll handler and the resulting route update */
const triggerScroll = async (): Promise<void> => {
  window.dispatchEvent(new Event('scroll'))
  await new Promise((resolve) => {
    setTimeout(resolve, 20)
  })
  await flushPromises()
}

const createProbe = (
  options: Parameters<typeof useActiveHeaderLinks>[0],
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'ActiveHeaderLinksProbe',
    setup() {
      useActiveHeaderLinks(options)

      return (): VNode =>
        h('div', { class: 'probe' }, [
          h('a', { class: 'header-link', href: '#a' }),
          h('a', { class: 'header-link', href: '#b' }),
          h(
            'div',
            { id: 'section-a' },
            h('a', { class: 'header-anchor', href: '#a' }),
          ),
          h(
            'div',
            { id: 'section-b' },
            h('a', { class: 'header-anchor', href: '#b' }),
          ),
        ])
    },
  })

const probeOptions = {
  headerAnchorSelector: '.header-anchor',
  headerLinkSelector: 'a.header-link',
  delay: 0,
  offset: 5,
}

/**
 * Stub the viewport rect of an element from its document top
 *
 * `happy-dom` does not compute layout, so the rect has to be derived from the
 * document position and the current scroll top, just as a browser does.
 *
 * @param element - The element to stub
 * @param top - The top of the element in the document
 */
const stubRectFromDocumentTop = (element: HTMLElement, top: number): void => {
  element.getBoundingClientRect = (): DOMRect =>
    ({ top: top - document.documentElement.scrollTop }) as DOMRect
}

/**
 * Give the sections that hold the header anchors a position in the document
 *
 * @param tops - The document tops of the sections, in DOM order
 */
const setSectionTops = (...tops: number[]): void => {
  const anchors = document.querySelectorAll<HTMLElement>('.header-anchor')

  for (const [index, top] of tops.entries())
    stubRectFromDocumentTop(anchors[index].parentElement!, top)
}

/**
 * Create a promise that can be resolved from the test
 *
 * @returns The promise and its resolver
 */
const createDeferred = (): { promise: Promise<void>; resolve: () => void } => {
  let resolveDeferred: () => void = () => {}

  const promise = new Promise<void>((resolve) => {
    resolveDeferred = resolve
  })

  return { promise, resolve: resolveDeferred }
}

describe('active header links composable', () => {
  it('should set the route hash of the anchor at the scroll position', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      setSectionTops(100, 200)

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b')
    } finally {
      wrapper.unmount()
    }
  })

  it('should keep the scroll position when the route hash changes', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })
    const replace = vi.spyOn(client.router, 'replace')

    try {
      setSectionTops(100, 200)

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b')
      // the navigation is wrapped by `withoutScrollRestoration()`, so the
      // client does not restore the scroll position and move the viewport
      expect(replace).toHaveBeenLastCalledWith(
        withoutScrollRestoration({
          path: '/guide/',
          query: {},
          hash: '#b',
        }),
      )
      expect(window.scrollY).toBe(250)
    } finally {
      replace.mockRestore()
      wrapper.unmount()
    }
  })

  it('should reconcile the hash when the page scrolls during an update', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })
    const replaceDeferred = createDeferred()
    const originalReplace = client.router.replace
    const replace = vi
      .spyOn(client.router, 'replace')
      .mockImplementation(async (to) => {
        await replaceDeferred.promise

        return originalReplace(to)
      })

    try {
      setSectionTops(100, 200)

      // the first update targets `#b` and stays pending
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      // the user scrolls back to `#a` during the update
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
      window.dispatchEvent(new Event('scroll'))
      await new Promise((resolve) => {
        setTimeout(resolve, 20)
      })

      replaceDeferred.resolve()
      await flushPromises()
      await flushPromises()

      expect(replace).toHaveBeenCalledTimes(2)
      expect(client.router.currentRoute.value.hash).toBe('#a')
    } finally {
      replace.mockRestore()
      wrapper.unmount()
    }
  })

  it('should clear the route hash at the page top', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      setSectionTops(100, 200)

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')

      // within `offset` pixels of the top
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 2 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('')
    } finally {
      wrapper.unmount()
    }
  })

  it('should not replace the route when already at the top', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })
    const replace = vi.spyOn(client.router, 'replace')

    try {
      setSectionTops(100, 200)

      // the route has no hash yet, so clearing it would be a no-op navigation
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 2 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('')
      expect(replace).not.toHaveBeenCalled()
    } finally {
      replace.mockRestore()
      wrapper.unmount()
    }
  })

  it('should ignore anchors without a matching header link', async () => {
    document.body.innerHTML = ''

    const OrphanProbe = defineComponent({
      name: 'OrphanProbe',
      setup() {
        useActiveHeaderLinks(probeOptions)

        return (): VNode =>
          h('div', { class: 'probe' }, [
            h('a', { class: 'header-link', href: '#a' }),
            h('a', { class: 'header-link', href: '#b' }),
            h(
              'div',
              { id: 'section-a' },
              h('a', { class: 'header-anchor', href: '#a' }),
            ),
            // there is no `a.header-link` pointing at `#orphan`
            h(
              'div',
              { id: 'section-orphan' },
              h('a', { class: 'header-anchor', href: '#orphan' }),
            ),
            h(
              'div',
              { id: 'section-b' },
              h('a', { class: 'header-anchor', href: '#b' }),
            ),
          ])
      },
    })

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: OrphanProbe,
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      setSectionTops(100, 200, 300)

      // the scroll position is above the orphan anchor
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')
    } finally {
      wrapper.unmount()
    }
  })

  it('should stop listening to scroll after unmount', async () => {
    document.body.innerHTML = ''

    const removeListenerSpy = vi.spyOn(window, 'removeEventListener')
    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    setSectionTops(100, 200)

    setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
    await triggerScroll()

    expect(client.router.currentRoute.value.hash).toBe('#a')

    removeListenerSpy.mockClear()
    wrapper.unmount()

    expect(
      removeListenerSpy.mock.calls.some(([type]) => type === 'scroll'),
    ).toBe(true)

    removeListenerSpy.mockRestore()
  })

  it('should tolerate a hash with a malformed escape', async () => {
    document.body.innerHTML = ''

    const MalformedHashProbe = defineComponent({
      name: 'MalformedHashProbe',
      setup() {
        useActiveHeaderLinks(probeOptions)

        return (): VNode =>
          h('div', { class: 'probe' }, [
            h('a', { class: 'header-link', href: '#a' }),
            h('a', { class: 'header-link', href: '#b%zz' }),
            h(
              'div',
              { id: 'section-a' },
              h('a', { class: 'header-anchor', href: '#a' }),
            ),
            h(
              'div',
              { id: 'section-b' },
              h('a', { class: 'header-anchor', href: '#b%zz' }),
            ),
          ])
      },
    })

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: MalformedHashProbe,
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      setSectionTops(100, 200)

      // the anchor hash is malformed, so it is used as it is
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b%zz')

      // the route hash is malformed now, and decoding it must not throw
      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 250 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b%zz')
    } finally {
      wrapper.unmount()
    }
  })

  it('should tolerate a malformed hash below the active anchor at the page bottom', async () => {
    document.body.innerHTML = ''

    const PageBottomProbe = defineComponent({
      name: 'PageBottomProbe',
      setup() {
        useActiveHeaderLinks(probeOptions)

        return (): VNode =>
          h('div', { class: 'probe' }, [
            h('a', { class: 'header-link', href: '#a' }),
            h('a', { class: 'header-link', href: '#b' }),
            h('a', { class: 'header-link', href: '#c%zz' }),
            h(
              'div',
              { id: 'section-a' },
              h('a', { class: 'header-anchor', href: '#a' }),
            ),
            h(
              'div',
              { id: 'section-b' },
              h('a', { class: 'header-anchor', href: '#b' }),
            ),
            h(
              'div',
              { id: 'section-c' },
              h('a', { class: 'header-anchor', href: '#c%zz' }),
            ),
          ])
      },
    })

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: PageBottomProbe,
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      setSectionTops(100, 200, 300)

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 150 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')

      // at the page bottom, the hash of every anchor below the active one is
      // compared with the route hash, which must tolerate a malformed escape
      setScrollMetrics({ innerHeight: 600, scrollHeight: 823, scrollTop: 220 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b')
    } finally {
      wrapper.unmount()
    }
  })

  it('should locate anchors inside a positioned ancestor by their document position', async () => {
    document.body.innerHTML = ''

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      // simulate sections laid out inside a positioned ancestor, which makes
      // `offsetTop` a small offset from that ancestor instead of a document
      // position, while their bounding rect stays in document coordinates
      const sections = document.querySelectorAll<HTMLElement>('.probe > div')

      for (const [index, offsetTop] of [20, 30].entries()) {
        Object.defineProperty(sections[index], 'offsetTop', {
          configurable: true,
          value: offsetTop,
          writable: true,
        })
      }

      setSectionTops(300, 500)

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 320 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#a')

      setScrollMetrics({ innerHeight: 600, scrollHeight: 3000, scrollTop: 520 })
      await triggerScroll()

      expect(client.router.currentRoute.value.hash).toBe('#b')
    } finally {
      wrapper.unmount()
    }
  })

  it('should listen to scroll events passively', async () => {
    document.body.innerHTML = ''

    const addListenerSpy = vi.spyOn(window, 'addEventListener')

    const client = await createTestClient({
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: createProbe(probeOptions),
      route: '/guide/',
    })
    const wrapper = await client.mount({ attachTo: document.body })

    try {
      const scrollListener = addListenerSpy.mock.calls.find(
        ([type]) => type === 'scroll',
      )

      expect(scrollListener?.[2]).toStrictEqual(
        expect.objectContaining({ passive: true }),
      )
    } finally {
      wrapper.unmount()
      addListenerSpy.mockRestore()
    }
  })
})

describe('active header links client config', () => {
  it('should apply the options defined in Node', async () => {
    document.body.innerHTML = ''

    const app = await createTestApp({
      plugins: [
        activeHeaderLinksPlugin({
          delay: 0,
          headerAnchorSelector: '.header-anchor',
          headerLinkSelector: 'a.custom-link',
          offset: 5,
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines).toMatchObject({
        __AHL_DELAY__: 0,
        __AHL_HEADER_ANCHOR_SELECTOR__: '.header-anchor',
        __AHL_HEADER_LINK_SELECTOR__: 'a.custom-link',
        __AHL_OFFSET__: 5,
      })

      const restore = stubClientDefines(defines)

      try {
        const { default: activeHeaderLinksClientConfig } =
          await import('../../src/client/config.js')

        const client = await createTestClient({
          clientConfigs: [activeHeaderLinksClientConfig],
          content: `
            <a class="custom-link" href="#a"></a>
            <div id="section-a"><a class="header-anchor" href="#a"></a></div>
          `,
          page: { path: '/guide/', title: 'Guide' },
          route: '/guide/',
        })
        const wrapper = await client.mount({ attachTo: document.body })

        try {
          setSectionTops(100)

          setScrollMetrics({
            innerHeight: 600,
            scrollHeight: 3000,
            scrollTop: 150,
          })
          await triggerScroll()

          expect(client.router.currentRoute.value.hash).toBe('#a')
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
