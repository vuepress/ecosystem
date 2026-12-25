// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, inject, onMounted, ref } from 'vue'
import { usePageData, useSiteLocaleData } from 'vuepress/client'

import { createTestClient, setSsr } from '../../src/client/createTestClient.js'
import { mountVuePress } from '../../src/client/mountVuePress.js'

const getSsrFlag = (): unknown =>
  (globalThis as Record<string, unknown>).__VUEPRESS_SSR__

const Counter = defineComponent({
  name: 'Counter',
  setup() {
    const count = ref(0)

    return (): VNode =>
      h(
        'button',
        {
          class: 'counter',
          onClick: () => {
            count.value += 1
          },
        },
        String(count.value),
      )
  },
})

const Probe = defineComponent({
  name: 'Probe',
  setup() {
    const page = usePageData()
    const siteLocale = useSiteLocaleData()

    return (): VNode =>
      h('div', { class: 'probe' }, [
        h('span', { class: 'page' }, page.value.title),
        h('span', { class: 'site' }, siteLocale.value.title),
      ])
  },
})

const SsrProbe = defineComponent({
  name: 'SsrProbe',
  setup: (): (() => VNode) => () =>
    h('span', { class: 'ssr' }, String(getSsrFlag())),
})

describe(mountVuePress, () => {
  it('should mount the component and support interaction', async () => {
    const wrapper = await mountVuePress({ content: Counter })

    expect(wrapper.find('.counter').text()).toBe('0')

    await wrapper.find('.counter').trigger('click')

    expect(wrapper.find('.counter').text()).toBe('1')
  })

  it('should provide the client data', async () => {
    const wrapper = await mountVuePress({
      content: Probe,
      page: { path: '/', title: 'Home' },
      site: { title: 'My Site' },
    })

    expect(wrapper.find('.page').text()).toBe('Home')
    expect(wrapper.find('.site').text()).toBe('My Site')
  })

  it('should run the lifecycle hooks inside the client data context', async () => {
    let mountedTitle = ''

    const HookProbe = defineComponent({
      name: 'HookProbe',
      setup() {
        const page = usePageData()

        onMounted(() => {
          mountedTitle = page.value.title
        })

        return (): VNode => h('div')
      },
    })

    await mountVuePress({
      content: HookProbe,
      page: { path: '/', title: 'Mounted' },
    })

    expect(mountedTitle).toBe('Mounted')
  })

  it('should apply the root components of the client configs', async () => {
    const Floating = defineComponent({
      name: 'Floating',
      setup: (): (() => VNode) => () =>
        h('div', { class: 'floating' }, 'Floating'),
    })

    const wrapper = await mountVuePress({
      clientConfigs: [{ rootComponents: [Floating] }],
      content: Counter,
    })

    expect(wrapper.find('.floating').text()).toBe('Floating')
    expect(wrapper.find('.counter').text()).toBe('0')
  })

  it('should finish the async enhance hooks before rendering the page', async () => {
    const injectedKey = Symbol('injected')
    const order: string[] = []

    const EnhanceProbe = defineComponent({
      name: 'EnhanceProbe',
      setup() {
        const value = inject(injectedKey, 'fallback')

        order.push(`probe:${value}`)

        return (): VNode => h('span', { class: 'enhanced' }, value)
      },
    })

    const wrapper = await mountVuePress({
      clientConfigs: [
        {
          enhance: async ({ app }): Promise<void> => {
            order.push('enhance:start')
            await Promise.resolve()
            app.provide(injectedKey, 'enhanced')
            order.push('enhance:end')
          },
        },
      ],
      content: EnhanceProbe,
    })

    expect(order).toStrictEqual([
      'enhance:start',
      'enhance:end',
      'probe:enhanced',
    ])
    expect(wrapper.find('.enhanced').text()).toBe('enhanced')
  })

  it('should attach the app to the given element', async () => {
    const container = document.createElement('div')

    document.body.append(container)

    const wrapper = await mountVuePress({
      attachTo: container,
      content: Counter,
    })

    expect(container.querySelector('.counter')).not.toBeNull()

    wrapper.unmount()
    container.remove()
  })

  it('should reject and clean up the mounted DOM when an enhance hook throws', async () => {
    const container = document.createElement('div')

    document.body.append(container)

    const client = await createTestClient({
      clientConfigs: [
        {
          enhance: (): Promise<void> =>
            Promise.reject(new Error('enhance failed')),
        },
      ],
      content: Counter,
    })

    await expect(client.mount({ attachTo: container })).rejects.toThrow(
      'enhance failed',
    )

    // @vue/test-utils appends its app container to `attachTo` on mount, and
    // only removes it when the wrapper is unmounted.
    expect(container.childElementCount).toBe(0)

    container.remove()
  })

  it('should restore the SSR flag after mounting', async () => {
    setSsr(false)

    const wrapper = await mountVuePress({ content: SsrProbe, ssr: true })

    expect(wrapper.find('.ssr').text()).toBe('true')
    expect(getSsrFlag()).toBe(false)

    wrapper.unmount()
  })

  it('should restore the previous SSR flag value after mounting', async () => {
    setSsr(true)

    try {
      const wrapper = await mountVuePress({ content: SsrProbe })

      expect(wrapper.find('.ssr').text()).toBe('false')
      expect(getSsrFlag()).toBe(true)

      wrapper.unmount()
    } finally {
      setSsr(false)
    }
  })

  it('should delete the SSR flag after mounting when it is not set before', async () => {
    delete (globalThis as Record<string, unknown>).__VUEPRESS_SSR__

    try {
      const wrapper = await mountVuePress({ content: SsrProbe, ssr: true })

      expect(wrapper.find('.ssr').text()).toBe('true')
      expect('__VUEPRESS_SSR__' in globalThis).toBe(false)

      wrapper.unmount()
    } finally {
      setSsr(false)
    }
  })

  it('should restore the SSR flag when mounting fails', async () => {
    setSsr(false)

    const client = await createTestClient({
      clientConfigs: [
        {
          enhance: (): Promise<void> =>
            Promise.reject(new Error('enhance failed')),
        },
      ],
      content: SsrProbe,
      ssr: true,
    })

    await expect(client.mount()).rejects.toThrow('enhance failed')

    expect(getSsrFlag()).toBe(false)
  })

  it('should keep the SSR flag until a concurrent render finishes', async () => {
    setSsr(false)

    let releaseRender!: () => void
    const renderGate = new Promise<void>((resolve) => {
      releaseRender = resolve
    })
    let markRenderStarted!: () => void
    const renderStarted = new Promise<void>((resolve) => {
      markRenderStarted = resolve
    })

    const renderTestClient = await createTestClient({
      clientConfigs: [
        {
          enhance: async (): Promise<void> => {
            markRenderStarted()
            await renderGate
          },
        },
      ],
      content: SsrProbe,
    })
    const mountTestClient = await createTestClient({
      content: SsrProbe,
      ssr: false,
    })

    const rendering = renderTestClient.renderToString()

    await renderStarted

    const wrapper = await mountTestClient.mount()

    try {
      // The render is still waiting for its enhance hook, so its SSR flag must
      // not be dropped when the mount finishes.
      expect(getSsrFlag()).toBe(true)

      releaseRender()

      await expect(rendering).resolves.toContain(
        '<span class="ssr">true</span>',
      )
      expect(getSsrFlag()).toBe(false)
    } finally {
      releaseRender()
      await Promise.allSettled([rendering])
      wrapper.unmount()
      setSsr(false)
    }
  })

  it('should not await the enhance hooks of a failed render', async () => {
    const enhance = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('first enhance failed'))
      .mockResolvedValue(undefined)

    const client = await createTestClient({
      clientConfigs: [{ enhance }],
      content: Counter,
    })

    await expect(client.renderToString()).rejects.toThrow(
      'first enhance failed',
    )

    const wrapper = await client.mount()

    expect(wrapper.find('.counter').text()).toBe('0')
  })

  it('should mount again on the same client', async () => {
    const enhance = vi.fn<() => void>()

    const client = await createTestClient({
      clientConfigs: [{ enhance }],
      content: Counter,
    })

    const first = await client.mount()
    const second = await client.mount()

    expect(first.find('.counter').text()).toBe('0')
    expect(second.find('.counter').text()).toBe('0')
    expect(enhance).toHaveBeenCalledTimes(2)
  })
})
