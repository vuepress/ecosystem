// @vitest-environment happy-dom

import { runInNewContext } from 'node:vm'

import { flushPromises } from '@vue/test-utils'
import { useRtl } from '@vuepress/plugin-rtl/client'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { TestClient } from '@vuepress/test-utils/client'
import {
  createTestClient,
  mountVuePress,
  renderVuePress,
} from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'
import type { ClientConfig } from 'vuepress/client'

import rtlClientConfig from '../../src/client/config.js'
import { getElement } from '../../src/client/utils/index.js'
import { getRtlScript } from '../../src/node/getRtlScript.js'
import { rtlPlugin } from '../../src/node/index.js'

const site = {
  locales: {
    '/': { lang: 'en-US' },
    '/ar/': { lang: 'ar' },
    '/en/': { lang: 'en-US' },
  },
}

// The plugin registers the composable once in the client config, so that its
// state survives route changes. The tests do the same.
const createRtlConfig = (
  locales: string[],
  selector?: Record<string, Record<string, string>>,
): ClientConfig => ({
  setup: () => useRtl(locales, selector),
})

const pageComponent: Component = defineComponent({
  name: 'TestPage',
  setup: () => () => h('div', { class: 'probe' }, 'probe'),
})

const createRtlClient = (
  locales: string[],
  selector?: Record<string, Record<string, string>>,
): Promise<TestClient> =>
  createTestClient({
    clientConfigs: [createRtlConfig(locales, selector)],
    content: pageComponent,
    page: { path: '/ar/' },
    routes: {
      '/en/': {
        component: pageComponent,
        pageData: { path: '/en/' },
      },
    },
    site,
  })

const resetDocument = (): void => {
  document.documentElement.removeAttribute('dir')
  delete document.documentElement.dataset.direction
  document.documentElement.style.removeProperty('direction')
  delete document.body.dataset.direction
  document.body.className = ''
  delete document.documentElement.dataset.vpRtlOriginals
}

describe(useRtl, () => {
  it('should apply the rtl direction to the html element for an rtl locale', async () => {
    resetDocument()

    await mountVuePress({
      clientConfigs: [createRtlConfig(['/ar/'])],
      content: pageComponent,
      page: { path: '/ar/' },
      site,
    })

    expect(document.documentElement.getAttribute('dir')).toBe('rtl')
    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      'rtl',
    )
  })

  it('should apply the ltr direction for a non-rtl locale', async () => {
    resetDocument()

    await mountVuePress({
      clientConfigs: [createRtlConfig(['/ar/'])],
      content: pageComponent,
      page: { path: '/en/' },
      site,
    })

    expect(document.documentElement.getAttribute('dir')).toBe('ltr')
    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      '',
    )
  })

  it('should toggle a class on the configured selector', async () => {
    resetDocument()

    await mountVuePress({
      clientConfigs: [
        createRtlConfig(['/ar/'], { body: { class: 'rtl-layout' } }),
      ],
      content: pageComponent,
      page: { path: '/ar/' },
      site,
    })

    expect(document.body.classList.contains('rtl-layout')).toBe(true)
  })

  it('should remove the class when the locale is not rtl', async () => {
    resetDocument()

    await mountVuePress({
      clientConfigs: [
        createRtlConfig(['/ar/'], { body: { class: 'rtl-layout' } }),
      ],
      content: pageComponent,
      page: { path: '/en/' },
      site,
    })

    expect(document.body.classList.contains('rtl-layout')).toBe(false)
  })

  it('should keep a class that existed before the plugin ran', async () => {
    resetDocument()
    document.body.classList.add('rtl-layout')

    await mountVuePress({
      clientConfigs: [
        createRtlConfig(['/ar/'], { body: { class: 'rtl-layout' } }),
      ],
      content: pageComponent,
      page: { path: '/en/' },
      site,
    })

    expect(document.body.classList.contains('rtl-layout')).toBe(true)
  })

  it('should flip the direction when navigating to another locale', async () => {
    resetDocument()

    const client = await createRtlClient(['/ar/'])
    const wrapper = await client.mount()

    expect(document.documentElement.getAttribute('dir')).toBe('rtl')

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.getAttribute('dir')).toBe('ltr')
    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      '',
    )

    wrapper.unmount()
  })

  it('should restore the dir attribute that existed before the plugin ran', async () => {
    resetDocument()
    document.documentElement.setAttribute('dir', 'auto')

    const client = await createRtlClient(['/ar/'])
    const wrapper = await client.mount()

    expect(document.documentElement.getAttribute('dir')).toBe('rtl')

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.getAttribute('dir')).toBe('auto')

    wrapper.unmount()
  })

  it('should restore an inline direction that existed before the plugin ran', async () => {
    resetDocument()
    document.documentElement.style.setProperty('direction', 'ltr')

    const client = await createRtlClient(['/ar/'])
    const wrapper = await client.mount()

    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      'rtl',
    )

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      'ltr',
    )

    wrapper.unmount()
  })

  it('should restore a custom attribute that existed before the plugin ran', async () => {
    resetDocument()
    document.documentElement.dataset.direction = 'horizontal'

    const client = await createRtlClient(['/ar/'], {
      html: { 'data-direction': 'rtl' },
    })
    const wrapper = await client.mount()

    expect(document.documentElement.dataset.direction).toBe('rtl')

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.dataset.direction).toBe('horizontal')

    wrapper.unmount()
  })

  it('should remove a custom attribute that did not exist before the plugin ran', async () => {
    resetDocument()

    const client = await createRtlClient(['/ar/'], {
      html: { 'data-direction': 'rtl' },
    })
    const wrapper = await client.mount()

    expect(document.documentElement.dataset.direction).toBe('rtl')

    await client.router.push('/en/')
    await flushPromises()

    expect(Object.hasOwn(document.documentElement.dataset, 'direction')).toBe(
      false,
    )

    wrapper.unmount()
  })

  it('should keep an attribute of another element that equals the configured value', async () => {
    resetDocument()
    document.body.dataset.direction = 'rtl'

    await mountVuePress({
      clientConfigs: [
        createRtlConfig(['/ar/'], { body: { 'data-direction': 'rtl' } }),
      ],
      content: pageComponent,
      page: { path: '/en/' },
      site,
    })

    expect(document.body.dataset.direction).toBe('rtl')
  })

  it('should restore the values recorded before hydration', async () => {
    resetDocument()
    document.documentElement.setAttribute('dir', 'auto')
    document.documentElement.style.setProperty('direction', 'ltr')

    // Run the script that the server renders into the head, so that the
    // client is tested against the real recorded state rather than a stub.
    runInNewContext(getRtlScript({ html: { dir: 'rtl' } }), {
      document,
      window,
    })

    expect(document.documentElement.getAttribute('dir')).toBe('rtl')

    const client = await createRtlClient(['/ar/'])
    const wrapper = await client.mount()

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.getAttribute('dir')).toBe('auto')
    expect(document.documentElement.style.getPropertyValue('direction')).toBe(
      'ltr',
    )
    expect(document.documentElement.dataset.vpRtlOriginals).toBeUndefined()

    wrapper.unmount()
  })

  it('should restore recorded attributes and classes', async () => {
    resetDocument()
    document.documentElement.dataset.direction = 'horizontal'

    const selector = {
      html: { 'data-direction': 'vertical', 'class': 'rtl-layout' },
    }

    runInNewContext(getRtlScript(selector), { document, window })

    expect(document.documentElement.dataset.direction).toBe('vertical')
    expect(document.documentElement.classList.contains('rtl-layout')).toBe(true)

    const client = await createRtlClient(['/ar/'], selector)
    const wrapper = await client.mount()

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.dataset.direction).toBe('horizontal')
    expect(document.documentElement.classList.contains('rtl-layout')).toBe(
      false,
    )

    wrapper.unmount()
  })

  it('should support space-separated classes', async () => {
    resetDocument()

    const selector = { html: { class: 'rtl layout' } }

    runInNewContext(getRtlScript(selector), { document, window })

    expect(document.documentElement.classList.contains('rtl')).toBe(true)
    expect(document.documentElement.classList.contains('layout')).toBe(true)
    expect(document.documentElement.dataset.vpRtlOriginals).toBeDefined()

    expect(
      JSON.parse(String(document.documentElement.dataset.vpRtlOriginals))
        .classes.html,
    ).toStrictEqual({ rtl: false, layout: false })

    const client = await createRtlClient(['/ar/'], selector)
    const wrapper = await client.mount()

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.classList.contains('rtl')).toBe(false)
    expect(document.documentElement.classList.contains('layout')).toBe(false)

    wrapper.unmount()
  })

  it('should not re-parse originals on later toggles', async () => {
    resetDocument()
    document.documentElement.dataset.vpRtlOriginals = JSON.stringify({
      attrs: { html: { dir: 'auto' } },
      classes: {},
      direction: 'ltr',
    })

    const client = await createRtlClient(['/ar/'], { html: { dir: 'rtl' } })
    const wrapper = await client.mount()

    // Replace the attribute with invalid JSON: later toggles must use the
    // originals cached on the first toggle instead of parsing it again.
    document.documentElement.dataset.vpRtlOriginals = 'invalid'

    await client.router.push('/en/')
    await flushPromises()

    expect(document.documentElement.getAttribute('dir')).toBe('auto')

    wrapper.unmount()
  })

  it('should keep toggling after repeated navigations', async () => {
    resetDocument()

    const client = await createRtlClient(['/ar/'])
    const wrapper = await client.mount()
    const navigate = async (path: string): Promise<string | null> => {
      await client.router.push(path)
      await flushPromises()

      return document.documentElement.getAttribute('dir')
    }

    await expect(navigate('/en/')).resolves.toBe('ltr')

    await expect(navigate('/ar/')).resolves.toBe('rtl')

    await expect(navigate('/en/')).resolves.toBe('ltr')

    await expect(navigate('/ar/')).resolves.toBe('rtl')

    wrapper.unmount()
  })

  it('should not touch the document in SSR', async () => {
    resetDocument()

    await expect(
      renderVuePress({
        clientConfigs: [createRtlConfig(['/ar/'])],
        content: pageComponent,
        page: { path: '/ar/' },
        site,
      }),
    ).resolves.toContain('probe')

    expect(document.documentElement.hasAttribute('dir')).toBe(false)
  })
})

describe('rtl client config', () => {
  it('should apply the options defined in Node', async () => {
    resetDocument()

    const app = await createTestApp({
      plugins: [
        rtlPlugin({
          locales: ['/ar/'],
          selector: { html: { dir: 'rtl' } },
        }),
      ],
    })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__RTL_LOCALES__).toStrictEqual(['/ar/'])
      expect(defines.__RTL_SELECTOR__).toStrictEqual({ html: { dir: 'rtl' } })

      const restore = stubClientDefines(defines)

      try {
        await mountVuePress({
          clientConfigs: [rtlClientConfig],
          content: 'content',
          page: { path: '/ar/' },
          site,
        })

        expect(document.documentElement.getAttribute('dir')).toBe('rtl')
      } finally {
        restore()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should fall back to the default options', async () => {
    const app = await createTestApp({ plugins: [rtlPlugin()] })

    try {
      const defines = await collectClientDefines(app)

      expect(defines.__RTL_LOCALES__).toStrictEqual(['/'])
      expect(defines.__RTL_SELECTOR__).toStrictEqual({ html: { dir: 'rtl' } })
    } finally {
      app.cleanup()
    }
  })
})

describe(getElement, () => {
  it('should resolve the html and body elements', () => {
    expect(getElement('html')).toBe(document.documentElement)
    expect(getElement('body')).toBe(document.body)
  })

  it('should resolve a custom selector and return null when missing', () => {
    const element = document.createElement('div')

    element.className = 'target'
    document.body.append(element)

    expect(getElement('.target')).toBe(element)
    expect(getElement('.missing')).toBeNull()

    element.remove()
  })
})
