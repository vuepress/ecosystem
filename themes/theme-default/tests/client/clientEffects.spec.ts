// @vitest-environment happy-dom

import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import type { VNode } from 'vue'

import { createClientConfigs } from './utils.js'

const DESKTOP_QUERY = '(min-width: 60rem)'

interface MediaQueryRecord {
  added: { event: string; query: string }[]
  created: string[]
  removed: { event: string; query: string }[]
}

const noopListener = (): void => undefined
const noopDispatch = (): boolean => false

const createMediaQueryList = (
  query: string,
  record: MediaQueryRecord,
): MediaQueryList => ({
  addEventListener: (event: string): void => {
    record.added.push({ event, query })
  },
  // eslint-disable-next-line typescript/no-deprecated
  addListener: noopListener,
  dispatchEvent: noopDispatch,
  matches: false,
  media: query,
  onchange: null,
  removeEventListener: (event: string): void => {
    record.removed.push({ event, query })
  },
  // eslint-disable-next-line typescript/no-deprecated
  removeListener: noopListener,
})

/**
 * Replace `window.matchMedia` with a stub that records how the queries are used
 *
 * 用桩替换 `window.matchMedia`，记录查询的创建与监听
 *
 * @returns The record of the stub and the restore function / 桩的记录与还原函数
 */
const stubMatchMedia = (): {
  record: MediaQueryRecord
  restore: () => void
} => {
  const original = window.matchMedia
  const record: MediaQueryRecord = { added: [], created: [], removed: [] }

  window.matchMedia = (query: string): MediaQueryList => {
    record.created.push(query)

    return createMediaQueryList(query, record)
  }

  return {
    record,
    restore: (): void => {
      window.matchMedia = original
    },
  }
}

const countMediaQueries = (record: MediaQueryRecord, event?: string): number =>
  event
    ? record.added.filter(
        (item) => item.event === event && item.query === DESKTOP_QUERY,
      ).length
    : record.created.filter((query) => query === DESKTOP_QUERY).length

const countRemovedMediaQueries = (
  record: MediaQueryRecord,
  event: string,
): number =>
  record.removed.filter(
    (item) => item.event === event && item.query === DESKTOP_QUERY,
  ).length

describe('theme client effects', () => {
  it('should not create the layout media query on module evaluation', async () => {
    const media = stubMatchMedia()

    try {
      await import('../../src/client/composables/useLayout.js')

      expect(countMediaQueries(media.record)).toBe(0)
      expect(countMediaQueries(media.record, 'change')).toBe(0)
    } finally {
      media.restore()
    }
  })

  it('should share a single layout media query between the consumers', async () => {
    const media = stubMatchMedia()
    let wrapper: Awaited<ReturnType<typeof mountVuePress>> | undefined

    try {
      const { useLayout } =
        await import('../../src/client/composables/useLayout.js')

      let layouts = 0
      const LayoutConsumer = defineComponent({
        name: 'LayoutConsumer',
        setup: () => {
          useLayout()
          layouts += 1

          return (): VNode => h('span', { class: 'layout-consumer' })
        },
      })

      wrapper = await mountVuePress({
        clientConfigs: await createClientConfigs(),
        page: { path: '/guide/', title: 'Guide' },
        themeData: {},
        rootComponent: defineComponent({
          name: 'LayoutConsumerRoot',
          setup: () => (): VNode =>
            h('div', [h(LayoutConsumer), h(LayoutConsumer)]),
        }),
      })

      await nextTick()

      expect(layouts).toBe(2)
      expect(wrapper.findAll('.layout-consumer')).toHaveLength(2)
      // one shared media query, created by the first consumer only
      expect(countMediaQueries(media.record)).toBe(1)
      expect(countMediaQueries(media.record, 'change')).toBe(1)

      wrapper.unmount()
      wrapper = undefined

      // the shared media query is disposed with the last consumer
      expect(countMediaQueries(media.record, 'change')).toBe(1)
      expect(countRemovedMediaQueries(media.record, 'change')).toBe(1)
    } finally {
      wrapper?.unmount()
      media.restore()
      document.documentElement.dataset.theme = ''
      localStorage.clear()
    }
  })

  it('should register a single window scroll listener for every consumer', async () => {
    const addEventListener = vi.spyOn(window, 'addEventListener')
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const countScrolls = (calls: unknown[][]): number =>
      calls.filter(([type]) => type === 'scroll').length
    let wrapper: VueWrapper | undefined

    try {
      const { useWindowScrollY } =
        await import('../../src/client/composables/useWindowScrollY.js')

      const ScrollConsumer = defineComponent({
        name: 'ScrollConsumer',
        setup() {
          const y = useWindowScrollY()

          return (): VNode => h('span', { class: 'scroll-y' }, `${y.value}`)
        },
      })

      wrapper = mount(
        defineComponent({
          name: 'ScrollConsumerRoot',
          setup: () => (): VNode =>
            h('div', [h(ScrollConsumer), h(ScrollConsumer)]),
        }),
      )

      await flushPromises()

      // both consumers share one scroll listener of the window
      expect(countScrolls(addEventListener.mock.calls)).toBe(1)
      expect(
        wrapper.findAll('.scroll-y').map((element) => element.text()),
      ).toStrictEqual(['0', '0'])

      document.documentElement.scrollTop = 120
      window.dispatchEvent(new Event('scroll'))
      await nextTick()

      // and they update together from the same scroll position
      expect(
        wrapper.findAll('.scroll-y').map((element) => element.text()),
      ).toStrictEqual(['120', '120'])

      wrapper.unmount()
      wrapper = undefined

      // the scroll listener is removed once every consumer is unmounted
      expect(countScrolls(removeEventListener.mock.calls)).toBe(1)
    } finally {
      wrapper?.unmount()
      document.documentElement.scrollTop = 0
      addEventListener.mockRestore()
      removeEventListener.mockRestore()
    }
  })
})
