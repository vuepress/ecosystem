// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import type { TestClient } from '@vuepress/test-utils/client'
import { createTestClient } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import type { VNode } from 'vue'

import { useActiveAnchor } from '../../src/client/composables/useActiveAnchor.js'

const ASIDE_VISIBLE_QUERY = '(min-width: 80rem)'

const noopListener = (): void => undefined
const noopDispatch = (): boolean => false

const createMediaQueryList = (query: string): MediaQueryList => ({
  addEventListener: noopListener,
  // eslint-disable-next-line typescript/no-deprecated
  addListener: noopListener,
  dispatchEvent: noopDispatch,
  matches: query === ASIDE_VISIBLE_QUERY,
  media: query,
  onchange: null,
  removeEventListener: noopListener,
  // eslint-disable-next-line typescript/no-deprecated
  removeListener: noopListener,
})

// the outline is hidden on small screens, and the composable only tracks the
// active anchor when it is visible
const stubAsideVisible = (): (() => void) => {
  const originalMatchMedia = window.matchMedia

  window.matchMedia = (query: string): MediaQueryList =>
    createMediaQueryList(query)

  return () => {
    window.matchMedia = originalMatchMedia
  }
}

const outlineIds = ['bar', 'foobar', 'a"b', String.raw`a\b`, '100%']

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
  it('should activate exactly the link of the current hash', async () => {
    const restoreMatchMedia = stubAsideVisible()
    const { client, wrapper } = await mountOutline()

    try {
      await activateHash(client, '#bar')

      expect(activeLinks(wrapper)).toStrictEqual(['#bar'])
    } finally {
      wrapper.unmount()
      restoreMatchMedia()
    }
  })

  it('should not crash on a hash with a literal `%`', async () => {
    const restoreMatchMedia = stubAsideVisible()
    const { client, wrapper } = await mountOutline()

    try {
      await activateHash(client, '#100%')

      expect(activeLinks(wrapper)).toStrictEqual(['#100%'])
    } finally {
      wrapper.unmount()
      restoreMatchMedia()
    }
  })

  it('should escape quotes and backslashes in the decoded hash', async () => {
    const restoreMatchMedia = stubAsideVisible()
    const { client, wrapper } = await mountOutline()

    try {
      await activateHash(client, '#a%22b')

      expect(activeLinks(wrapper)).toStrictEqual(['#a"b'])

      await activateHash(client, '#a%5Cb')

      expect(activeLinks(wrapper)).toStrictEqual([String.raw`#a\b`])
    } finally {
      wrapper.unmount()
      restoreMatchMedia()
    }
  })
})
