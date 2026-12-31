// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick, reactive, ref, watch } from 'vue'
import { defineClientConfig } from 'vuepress/client'

import type { SearchClientConfig } from '../src/client/define.js'
import { setSearchClientConfig } from '../src/client/define.js'
import type { SearchOptions } from '../src/client/helpers/index.js'
import {
  defineSearchConfig,
  injectSearchConfig,
  useSearchOptions,
} from '../src/client/helpers/index.js'

const createConfig = (): SearchClientConfig => ({
  options: {
    searchDelay: 150,
    suggestDelay: 0,
    queryHistoryCount: 0,
    resultHistoryCount: 0,
    hotKeys: [],
    worker: 'search.worker.js',
    workerIdleTimeout: 60_000,
  },
  locales: {},
  store: {},
})

const createProbe = (): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'SearchOptionsProbe',

    setup() {
      const options = useSearchOptions()
      const version = ref(0)

      watch(options, () => {
        version.value += 1
      })

      return (): VNode =>
        h(
          'div',
          {
            'id': 'options',
            'data-version': version.value,
          },
          JSON.stringify(options.value),
        )
    },
  })

const mountProbe = (): Promise<VueWrapper> => {
  const container = document.createElement('div')

  document.body.append(container)

  return mountVuePress({
    attachTo: container,
    clientConfigs: [
      defineClientConfig({
        enhance: ({ app }) => {
          injectSearchConfig(app)
        },
      }),
    ],
    page: { path: '/' },
    rootComponent: createProbe(),
    site: { locales: { '/': { lang: 'en-US' } } },
  })
}

const cleanup = (wrapper: VueWrapper | undefined): void => {
  wrapper?.unmount()
  defineSearchConfig({})
  document.body.innerHTML = ''
}

describe(defineSearchConfig, () => {
  it('stops watching a previous ref when called again', async () => {
    setSearchClientConfig(createConfig())

    const first = ref<SearchOptions>({ limit: 1 })
    const second = ref<SearchOptions>({ limit: 2 })

    defineSearchConfig(first)

    const wrapper = await mountProbe()

    try {
      expect(wrapper.get('#options').text()).toBe('{"limit":1}')

      defineSearchConfig(second)
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"limit":2}')

      first.value = { limit: 3 }
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"limit":2}')

      second.value = { limit: 4 }
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"limit":4}')
    } finally {
      cleanup(wrapper)
    }
  })

  it('stops observing a previous getter when replaced by plain options', async () => {
    setSearchClientConfig(createConfig())

    const limit = ref(1)

    defineSearchConfig(() => ({ limit: limit.value }))

    const wrapper = await mountProbe()

    try {
      limit.value = 5
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"limit":5}')

      defineSearchConfig({ limit: 9 })
      limit.value = 1
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"limit":9}')
    } finally {
      cleanup(wrapper)
    }
  })

  it('updates when nested fields of a ref option change', async () => {
    setSearchClientConfig(createConfig())

    const options = ref<SearchOptions>({
      boost: { heading: 5 },
      locales: { '/': { limit: 1 } },
    })

    defineSearchConfig(options)

    const wrapper = await mountProbe()

    try {
      expect(wrapper.get('#options').text()).toBe(
        '{"boost":{"heading":5},"limit":1}',
      )
      expect(wrapper.get('#options').attributes('data-version')).toBe('0')

      options.value.boost!.heading = 10
      await nextTick()

      expect(wrapper.get('#options').text()).toBe(
        '{"boost":{"heading":10},"limit":1}',
      )
      expect(wrapper.get('#options').attributes('data-version')).toBe('1')

      options.value.locales!['/'].limit = 2
      await nextTick()

      expect(wrapper.get('#options').text()).toBe(
        '{"boost":{"heading":10},"limit":2}',
      )
      expect(wrapper.get('#options').attributes('data-version')).toBe('2')
    } finally {
      cleanup(wrapper)
    }
  })

  it('updates when nested fields of a reactive option change', async () => {
    setSearchClientConfig(createConfig())

    const options = reactive<SearchOptions>({ boost: { heading: 5 } })

    defineSearchConfig(options)

    const wrapper = await mountProbe()

    try {
      expect(wrapper.get('#options').text()).toBe('{"boost":{"heading":5}}')
      expect(wrapper.get('#options').attributes('data-version')).toBe('0')

      options.boost!.heading = 10
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"boost":{"heading":10}}')
      expect(wrapper.get('#options').attributes('data-version')).toBe('1')
    } finally {
      cleanup(wrapper)
    }
  })

  it('updates when nested fields of a getter option change', async () => {
    setSearchClientConfig(createConfig())

    const options = reactive<SearchOptions>({ boost: { heading: 5 } })

    defineSearchConfig(() => options)

    const wrapper = await mountProbe()

    try {
      expect(wrapper.get('#options').text()).toBe('{"boost":{"heading":5}}')
      expect(wrapper.get('#options').attributes('data-version')).toBe('0')

      options.boost!.heading = 10
      await nextTick()

      expect(wrapper.get('#options').text()).toBe('{"boost":{"heading":10}}')
      expect(wrapper.get('#options').attributes('data-version')).toBe('1')
    } finally {
      cleanup(wrapper)
    }
  })
})
