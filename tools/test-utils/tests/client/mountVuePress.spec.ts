// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, inject, onMounted, ref } from 'vue'
import { usePageData, useSiteLocaleData } from 'vuepress/client'

import { createTestClient } from '../../src/client/createTestClient.js'
import { mountVuePress } from '../../src/client/mountVuePress.js'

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
