// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import type { TestClient } from '@vuepress/test-utils/client'
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import type { VNode } from 'vue'

import { useActiveAnchor } from '../../src/client/composables/useActiveAnchor.js'

const ASIDE_VISIBLE_QUERY = '(min-width: 80rem)'

const noopDispatch = (): boolean => false

type MediaQueryListener = (event: MediaQueryListEvent) => void

const createMediaQueryList = (
  query: string,
  getMatches: () => boolean,
  listeners: Set<MediaQueryListener>,
): MediaQueryList =>
  ({
    addEventListener: (type: string, listener: MediaQueryListener): void => {
      if (type === 'change') listeners.add(listener)
    },
    // eslint-disable-next-line typescript/no-deprecated
    addListener: (listener: MediaQueryListener): void => {
      listeners.add(listener)
    },
    dispatchEvent: noopDispatch,
    get matches(): boolean {
      return getMatches()
    },
    media: query,
    onchange: null,
    removeEventListener: (type: string, listener: MediaQueryListener): void => {
      if (type === 'change') listeners.delete(listener)
    },
    // eslint-disable-next-line typescript/no-deprecated
    removeListener: (listener: MediaQueryListener): void => {
      listeners.delete(listener)
    },
  }) as MediaQueryList

// the outline is hidden on small screens, and the composable only tracks the
// active anchor when it is visible, so a test can resize across the breakpoint
interface MatchMediaStub {
  setMatches: (matches: boolean) => void
  restore: () => void
}

const stubAsideVisibility = (initialMatches: boolean): MatchMediaStub => {
  const originalMatchMedia = window.matchMedia
  const listeners = new Set<MediaQueryListener>()
  let matches = initialMatches
  const mediaQueryList = createMediaQueryList(
    ASIDE_VISIBLE_QUERY,
    () => matches,
    listeners,
  )

  window.matchMedia = (query: string): MediaQueryList =>
    query === ASIDE_VISIBLE_QUERY
      ? mediaQueryList
      : createMediaQueryList(query, () => false, new Set<MediaQueryListener>())

  return {
    setMatches(value: boolean): void {
      matches = value

      for (const listener of listeners)
        listener({ matches: value } as MediaQueryListEvent)
    },
    restore(): void {
      window.matchMedia = originalMatchMedia
    },
  }
}

const stubAsideVisible = (): (() => void) => stubAsideVisibility(true).restore

// `bar`/`foobar` guard the suffix trap of the previous `[href$=...]` lookup;
// the ids with a leading `x` guard it for the decoded ids below
const outlineIds = [
  'bar',
  'foobar',
  'a"b',
  String.raw`a\b`,
  '100%',
  'x/a',
  '/a',
  'x#a',
  '#a',
  'x?a',
  '?a',
  'x%a',
  '%a',
  'x指南',
  '指南',
]

const OutlineProbe = defineComponent({
  name: 'OutlineProbe',
  setup() {
    const container = ref<HTMLElement | null>(null)
    const marker = ref<HTMLElement | null>(null)

    useActiveAnchor(container, marker)

    return (): (VNode | null)[] => [
      h(
        'aside',
        { ref: container },
        outlineIds.map((id) =>
          h('a', { class: 'outline-link', href: `#${id}` }, id),
        ),
      ),
      h('div', { ref: marker }),
    ]
  },
})

interface MountedOutline {
  client: TestClient
  wrapper: VueWrapper
}

const mountOutline = async (): Promise<MountedOutline> => {
  const client = await createTestClient({
    page: { path: '/page.html', title: 'Page' },
    rootComponent: OutlineProbe,
  })

  return { client, wrapper: await client.mount() }
}

// the stub must be restored even when the mount fails, so the spec runs each
// case through this helper
const withVisibleAside = async (
  run: (mounted: MountedOutline) => Promise<void>,
): Promise<void> => {
  const restoreMatchMedia = stubAsideVisible()

  try {
    const mounted = await mountOutline()

    try {
      await run(mounted)
    } finally {
      mounted.wrapper.unmount()
    }
  } finally {
    restoreMatchMedia()
  }
}

// wait for the route watcher of the composable (flushed post) to run
const activateHash = async (
  client: TestClient,
  hash: string,
): Promise<void> => {
  await client.router.push({ path: '/page.html', hash })
  await nextTick()
  await nextTick()
}

const activeLinks = (wrapper: VueWrapper): string[] =>
  wrapper
    .findAll('.outline-link.active')
    .map((link) => link.attributes('href') ?? '')

describe(useActiveAnchor, () => {
  it('should activate the link of the current hash', async () => {
    // behavior guard: the hash of the page still activates exactly one link
    await withVisibleAside(async ({ client, wrapper }) => {
      await activateHash(client, '#bar')

      expect(activeLinks(wrapper)).toStrictEqual(['#bar'])
    })
  })

  it('should not crash on a hash with a literal `%`', async () => {
    await withVisibleAside(async ({ client, wrapper }) => {
      await activateHash(client, '#100%')

      expect(activeLinks(wrapper)).toStrictEqual(['#100%'])
    })
  })

  it('should handle quotes and backslashes in the decoded hash', async () => {
    await withVisibleAside(async ({ client, wrapper }) => {
      await activateHash(client, '#a%22b')

      expect(activeLinks(wrapper)).toStrictEqual(['#a"b'])

      await activateHash(client, '#a%5Cb')

      expect(activeLinks(wrapper)).toStrictEqual([String.raw`#a\b`])
    })
  })

  it('should decode the reserved characters of the hash', async () => {
    await withVisibleAside(async ({ client, wrapper }) => {
      // the hash is a fragment, so `%2F`, `%23` and `%3F` have to become `/`,
      // `#` and `?` instead of staying encoded like in a whole route path
      await activateHash(client, '#%2Fa')

      expect(activeLinks(wrapper)).toStrictEqual(['#/a'])

      await activateHash(client, '#%23a')

      expect(activeLinks(wrapper)).toStrictEqual(['##a'])

      await activateHash(client, '#%3Fa')

      expect(activeLinks(wrapper)).toStrictEqual(['#?a'])
    })
  })

  it('should decode a percent-encoded unicode hash', async () => {
    await withVisibleAside(async ({ client, wrapper }) => {
      await activateHash(client, '#%E6%8C%87%E5%8D%97')

      expect(activeLinks(wrapper)).toStrictEqual(['#指南'])
    })
  })

  it('should match a literal `%` in both forms of the hash', async () => {
    await withVisibleAside(async ({ client, wrapper }) => {
      await activateHash(client, '#%25a')

      expect(activeLinks(wrapper)).toStrictEqual(['#%a'])

      await activateHash(client, '#x%a')

      expect(activeLinks(wrapper)).toStrictEqual(['#x%a'])
    })
  })

  it('should activate the current link once the aside becomes visible', async () => {
    // the page may load (or its hash may change) below `80rem`, which skips the
    // sync; widening the viewport past the breakpoint has to catch up
    const stub = stubAsideVisibility(false)

    try {
      const { client, wrapper } = await mountOutline()

      try {
        await activateHash(client, '#bar')

        expect(activeLinks(wrapper)).toStrictEqual([])

        stub.setMatches(true)
        await nextTick()

        expect(activeLinks(wrapper)).toStrictEqual(['#bar'])
      } finally {
        wrapper.unmount()
      }
    } finally {
      stub.restore()
    }
  })
})
