import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Component, VNode } from 'vue'

import VPNavBarTitle from '../../src/client/components/VPNavBarTitle.vue'
import NotFound from '../../src/client/layouts/NotFound.vue'
import { createClientConfigs } from './utils.js'

const { resolveLocaleLink, useLangs } =
  await import('../../src/client/composables/useLangs.js')

const locales = {
  '/': { label: 'English', lang: 'en-US' },
  '/zh/': { label: '中文', lang: 'zh-CN' },
}

const LangProbe = defineComponent({
  setup() {
    const { localeLinks } = useLangs({ linkToCorrespondingPage: true })

    return (): VNode =>
      h(
        'div',
        localeLinks.value.map(({ text, link }) => h('a', { href: link }, text)),
      )
  },
})

const renderLocaleLinks = (
  routes: NonNullable<Parameters<typeof renderVuePress>[0]>['routes'],
): Promise<string> =>
  renderVuePress({
    page: {
      path: '/guide/config.html',
      title: 'Config',
      data: { filePathRelative: 'guide/config.md' },
    },
    rootComponent: LangProbe,
    routes,
    themeData: { locales },
  })

const route = {
  path: '/guide/config.html',
  fullPath: '/guide/config.html#options',
  hash: '#options',
} as Parameters<typeof resolveLocaleLink>[0]

describe(resolveLocaleLink, () => {
  it('should link to the corresponding page of the target locale', () => {
    const link = resolveLocaleLink(
      { ...route, fullPath: '/guide/config.html' },
      {
        targetLocaleLink: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/guide/config.html']),
    )

    expect(link).toBe('/zh/guide/config.html')
  })

  it('should keep the query and the hash of the current page', () => {
    const link = resolveLocaleLink(route, {
      targetLocaleLink: '/zh/',
      currentLocalePath: '/',
      linkToCorrespondingPage: true,
    })

    expect(link).toBe('/zh/guide/config.html#options')
  })

  it('should fall back to the home page of the target locale', () => {
    const link = resolveLocaleLink(
      route,
      {
        targetLocaleLink: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/']),
    )

    expect(link).toBe('/zh/')
  })

  it('should not append the page path when it is disabled', () => {
    const link = resolveLocaleLink(
      route,
      {
        targetLocaleLink: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: false,
      },
      new Set(['/guide/config.html', '/zh/']),
    )

    expect(link).toBe('/zh/#options')
  })
})

describe(resolveLocaleLink, () => {
  it('should derive the page path from the route path', () => {
    const link = resolveLocaleLink(
      route,
      {
        targetLocaleLink: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/guide/config.html']),
    )

    expect(link).toBe('/zh/guide/config.html#options')
  })
})

describe(useLangs, () => {
  it('should link to the corresponding page when it exists', async () => {
    const html = await renderLocaleLinks({
      '/guide/config.html': {},
      '/zh/guide/config.html': {},
    })

    expect(html).toContain('href="/zh/guide/config.html"')
  })

  it('should match a percent-encoded route path', async () => {
    const html = await renderVuePress({
      page: {
        path: '/指南/config.html',
        title: 'Config',
        data: { filePathRelative: '指南/config.md' },
      },
      rootComponent: LangProbe,
      routes: {
        '/%E6%8C%87%E5%8D%97/config.html': {},
        '/zh/%E6%8C%87%E5%8D%97/config.html': {},
      },
      themeData: { locales },
    })

    expect(html).toContain('href="/zh/指南/config.html"')
  })

  it('should derive the corresponding page from the route for a page without a file', async () => {
    const html = await renderVuePress({
      page: {
        path: '/guide/config.html',
        title: 'Config',
      },
      rootComponent: LangProbe,
      routes: {
        '/guide/config.html': {},
        '/zh/guide/config.html': {},
      },
      themeData: { locales },
    })

    expect(html).toContain('href="/zh/guide/config.html"')
  })

  it('should use the route locale path as the page prefix, not the link of the locale', async () => {
    const html = await renderVuePress({
      page: {
        path: '/zh/guide/config.html',
        title: 'Config',
        data: { filePathRelative: 'zh/guide/config.md' },
      },
      rootComponent: LangProbe,
      routes: {
        '/guide/config.html': {},
        '/zh/guide/config.html': {},
      },
      site: {
        locales: {
          '/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
        },
      },
      themeData: {
        locales: {
          '/': { label: 'English', lang: 'en-US' },
          // the link is the target of the language menu only, it is not the
          // path prefix of the pages of the locale
          '/zh/': { label: '中文', lang: 'zh-CN', link: '/zh-CN/' },
        },
      },
    })

    expect(html).toContain('href="/guide/config.html"')
  })

  it('should link to the home page of the locale when the page is missing', async () => {
    const html = await renderLocaleLinks({
      '/guide/config.html': {},
      '/zh/': {},
    })

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh/guide/config.html')
  })
})

describe('locale fallbacks', () => {
  const renderWithCustomLocaleLink = async (
    rootComponent: Component,
  ): Promise<string> =>
    renderVuePress({
      page: {
        path: '/zh/guide/config.html',
        title: 'Config',
        data: { filePathRelative: 'zh/guide/config.md' },
      },
      rootComponent,
      clientConfigs: await createClientConfigs(),
      site: {
        locales: {
          '/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
        },
      },
      themeData: {
        locales: {
          '/': { label: 'English', lang: 'en-US' },
          // the link is the target of the language menu only, it is not the
          // home page of the locale
          '/zh/': { label: '中文', lang: 'zh-CN', link: '/zh-CN/' },
        },
      },
    })

  it('should fall back to the route locale path for the navbar title', async () => {
    const html = await renderWithCustomLocaleLink(VPNavBarTitle)

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh-CN/')
  })

  it('should fall back to the route locale path for the 404 link', async () => {
    const html = await renderWithCustomLocaleLink(NotFound)

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh-CN/')
  })
})
