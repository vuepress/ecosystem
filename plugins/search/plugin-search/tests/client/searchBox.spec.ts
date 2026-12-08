// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { createTestClient, mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Component, Ref, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import { SearchBox } from '../../src/client/components/SearchBox.js'
import type { SearchPluginLocaleConfig } from '../../src/client/types.js'
import type { SearchIndex } from '../../src/shared/index.js'

vi.mock(
  import('../../src/client/composables/useSearchIndex.js'),
  async (): Promise<{ useSearchIndex: () => Ref<SearchIndex> }> => {
    const { ref } = await import('vue')

    return {
      useSearchIndex: (): Ref<SearchIndex> =>
        ref([
          {
            extraFields: [],
            headers: [],
            path: '/',
            pathLocale: '/',
            title: 'Home',
          },
          {
            extraFields: [],
            headers: [
              {
                children: [],
                level: 2,
                link: '#getting-started',
                slug: 'getting-started',
                title: 'Getting Started',
              },
            ],
            path: '/guide/',
            pathLocale: '/',
            title: 'Guide',
          },
          {
            extraFields: [],
            headers: [
              {
                children: [],
                level: 2,
                link: '#getting-started',
                slug: 'getting-started',
                title: 'Getting Started',
              },
            ],
            path: '/about/',
            pathLocale: '/',
            title: 'About',
          },
        ]),
    }
  },
)

const locales: SearchPluginLocaleConfig = { '/': { placeholder: 'Search' } }

const site = { locales: { '/': { lang: 'en-US' } } }

const createSearchBox = (props: {
  hotKeys?: string[]
  maxSuggestions?: number
}): Component =>
  defineComponent({
    name: 'TestSearchBox',
    setup: (): (() => VNode) => () => h(SearchBox, { locales, ...props }),
  })

const mountSearchBox = async (
  props: { hotKeys?: string[]; maxSuggestions?: number } = {},
): Promise<Awaited<ReturnType<typeof mountVuePress>>> => {
  const container = document.createElement('div')

  document.body.append(container)

  return mountVuePress({
    attachTo: container,
    page: { path: '/' },
    rootComponent: createSearchBox(props),
    site,
  })
}

describe('search box', () => {
  it('should render the input with the localized placeholder', async () => {
    const wrapper = await mountSearchBox()

    expect(wrapper.find('input[type="search"]').attributes('placeholder')).toBe(
      'Search',
    )
  })

  it('should show the matching suggestions while typing', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    const suggestions = wrapper.findAll(
      '.vp-search-bar-suggestions .vp-search-bar-suggestion',
    )

    expect(suggestions).toHaveLength(1)
    expect(suggestions[0].text()).toContain('Guide')
    expect(suggestions[0].find('a').attributes('href')).toBe('/guide/')
  })

  it('should show the header of a matched section', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('getting')
    await flushPromises()

    expect(
      wrapper
        .find('.vp-search-bar-suggestion .vp-search-bar-page-header')
        .text(),
    ).toBe('> Getting Started')
    expect(wrapper.find('.vp-search-bar-suggestion a').attributes('href')).toBe(
      '/guide/#getting-started',
    )
  })

  it('should not show more suggestions than the maximum', async () => {
    const wrapper = await mountSearchBox({ maxSuggestions: 1 })
    const input = wrapper.find('input')

    await input.trigger('focus')
    // `g` matches both the page title and one of its headers
    await input.setValue('g')
    await flushPromises()

    expect(wrapper.findAll('.vp-search-bar-suggestion')).toHaveLength(1)
  })

  it('should hide the suggestions when the query does not match', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('zzz')
    await flushPromises()

    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(false)
  })

  it('should hide the suggestions when the input loses focus', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(true)

    await input.trigger('blur')

    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(false)
  })

  it('should expose combobox semantics on the input', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    expect(input.attributes()).toMatchObject({
      'role': 'combobox',
      'aria-label': 'Search',
      'aria-autocomplete': 'list',
      'aria-expanded': 'false',
    })
    expect(input.attributes('aria-controls')).toBeTruthy()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const listboxId = input.attributes('aria-controls')

    expect(wrapper.find(`[id="${listboxId}"]`).exists()).toBe(false)

    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find(`[id="${listboxId}"]`).exists()).toBe(true)
  })

  it('should expose listbox semantics on the suggestion list', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    const listbox = wrapper.find(`[id="${input.attributes('aria-controls')}"]`)

    expect(listbox.attributes('role')).toBe('listbox')

    const options = wrapper.findAll('[role="option"]')

    expect(options).toHaveLength(1)
    expect(options[0].attributes('aria-selected')).toBe('true')
    expect(options[0].find('a').exists()).toBe(true)
  })

  it('should point aria-activedescendant at the highlighted suggestion', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('g')
    await flushPromises()

    let options = wrapper.findAll('[role="option"]')

    expect(options.length).toBeGreaterThan(1)
    expect(input.attributes('aria-activedescendant')).toBe(
      options[0].attributes('id'),
    )
    expect(options[0].attributes('aria-selected')).toBe('true')
    expect(options[1].attributes('aria-selected')).toBe('false')

    await input.trigger('keydown', { key: 'ArrowDown' })

    options = wrapper.findAll('[role="option"]')

    expect(input.attributes('aria-activedescendant')).toBe(
      options[1].attributes('id'),
    )
    expect(options[0].attributes('aria-selected')).toBe('false')
    expect(options[1].attributes('aria-selected')).toBe('true')
  })

  it('should close the suggestions and blur the input on escape', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    input.element.focus()
    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(true)
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(input.element)

    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(false)
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(document.activeElement).not.toBe(input.element)
  })

  it('should move the focus between the suggestions with the arrow keys', async () => {
    const wrapper = await mountSearchBox()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('g')
    await flushPromises()

    const getFocused = (): string =>
      wrapper
        .findAll('.vp-search-bar-suggestion')
        .findIndex((item) => item.classes().includes('focus'))
        .toString()

    expect(getFocused()).toBe('0')

    await input.trigger('keydown', { key: 'ArrowDown' })

    expect(getFocused()).toBe('1')

    await input.trigger('keydown', { key: 'ArrowUp' })

    expect(getFocused()).toBe('0')

    // wrapping around
    await input.trigger('keydown', { key: 'ArrowUp' })

    expect(getFocused()).toBe('1')
  })

  it('should navigate to the focused suggestion when pressing enter', async () => {
    const client = await createTestClient({
      page: { path: '/' },
      rootComponent: createSearchBox({}),
      routes: { '/guide/': {} },
      site,
    })
    const wrapper = await client.mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('guide')
    await flushPromises()

    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(client.router.currentRoute.value.path).toBe('/guide/')
    // the query is reset after the navigation
    expect(wrapper.find('.vp-search-bar-suggestions').exists()).toBe(false)
  })

  it('should include the site base in the suggestion links', async () => {
    const client = await createTestClient({
      base: '/base/',
      page: { path: '/' },
      rootComponent: createSearchBox({}),
      routes: { '/guide/': {} },
      site,
    })
    const wrapper = await client.mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    await input.setValue('getting')
    await flushPromises()

    expect(wrapper.find('.vp-search-bar-suggestion a').attributes('href')).toBe(
      '/base/guide/#getting-started',
    )

    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    // the router handles the base itself, so the navigation still works
    expect(client.router.currentRoute.value.path).toBe('/guide/')
  })

  it('should navigate to the first suggestion after the list shrinks', async () => {
    const client = await createTestClient({
      page: { path: '/' },
      rootComponent: createSearchBox({}),
      routes: { '/guide/': {} },
      site,
    })
    const wrapper = await client.mount()
    const input = wrapper.find('input')

    await input.trigger('focus')
    // `g` matches several suggestions, so the focus can move away from the first
    await input.setValue('g')
    await flushPromises()
    await input.trigger('keydown', { key: 'ArrowDown' })

    // `guide` only matches a single suggestion, the stale focus index must reset
    await input.setValue('guide')
    await flushPromises()

    expect(wrapper.findAll('.vp-search-bar-suggestion')).toHaveLength(1)

    await input.trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(client.router.currentRoute.value.path).toBe('/guide/')
  })

  it('should focus the input when a hotkey is pressed', async () => {
    const wrapper = await mountSearchBox({ hotKeys: ['s'] })
    const input = wrapper.find('input')

    expect(document.activeElement).not.toBe(input.element)

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: 's',
      }),
    )
    await flushPromises()

    expect(document.activeElement).toBe(input.element)
  })

  it('should ignore the hotkey when a text control is focused', async () => {
    const wrapper = await mountSearchBox({ hotKeys: ['s'] })
    const input = wrapper.find('input')

    const onBody = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 's',
    })
    document.body.dispatchEvent(onBody)

    expect(onBody.defaultPrevented).toBe(true)

    input.element.focus()
    const onInput = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 's',
    })
    input.element.dispatchEvent(onInput)

    expect(onInput.defaultPrevented).toBe(false)
  })
})
