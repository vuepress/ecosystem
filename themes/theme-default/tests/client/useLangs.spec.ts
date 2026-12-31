import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Component, VNode } from 'vue'

import VPNavBarTitle from '../../src/client/components/VPNavBarTitle.vue'
import NotFound from '../../src/client/layouts/NotFound.vue'
import { createClientConfigs } from './utils.js'

const { resolveLocaleLink, useLangs } =
  await import('../../src/client/composables/useLangs.js')
const { useThemeLocales } =
  await import('../../src/client/composables/useThemeLocalePath.js')

const siteLocales = {
  '/': { title: 'My Site', lang: 'en-US' },
  '/zh/': { title: '我的站点', lang: 'zh-CN' },
}

const themeLocales = {
  '/': { label: 'English' },
  '/zh/': { label: '简体中文' },
}

// the deprecated `lang` and `link` of a theme locale must not affect the
// language menu, even if a JavaScript config still passes them
const legacyThemeLocales = {
  '/': { label: 'English', lang: 'fr-FR', link: '/' },
  '/zh/': { label: '简体中文', lang: 'ja-JP', link: '/zh-CN/' },
} as unknown as typeof themeLocales

const LangProbe = defineComponent({
  setup() {
    const { localeLinks } = useLangs({ linkToCorrespondingPage: true })

    return (): VNode =>
      h(
        'div',
        localeLinks.value.map(({ text, link, lang }) =>
          h('a', { href: link, lang, hreflang: lang }, text),
        ),
      )
  },
})

const CurrentLangProbe = defineComponent({
  setup() {
    const { currentLang } = useLangs()

    return (): VNode =>
      h('div', {
        'data-current-label': currentLang.value.label,
        'data-current-link': currentLang.value.link,
      })
  },
})

const LocaleLangProbe = defineComponent({
  setup() {
    const locales = useThemeLocales()

    return (): VNode =>
      h(
        'div',
        Object.entries(locales.value).map(([path, locale]) =>
          h('span', { 'data-path': path, 'lang': locale.lang }),
        ),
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
    site: { locales: siteLocales },
    themeData: { locales: themeLocales },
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
        targetLocalePath: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/guide/config.html']),
    )

    expect(link).toBe('/zh/guide/config.html')
  })

  it('should keep the query and the hash of the current page', () => {
    const link = resolveLocaleLink(route, {
      targetLocalePath: '/zh/',
      currentLocalePath: '/',
      linkToCorrespondingPage: true,
    })

    expect(link).toBe('/zh/guide/config.html#options')
  })

  it('should fall back to the home page of the target locale', () => {
    const link = resolveLocaleLink(
      route,
      {
        targetLocalePath: '/zh/',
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
        targetLocalePath: '/zh/',
        currentLocalePath: '/',
        linkToCorrespondingPage: false,
      },
      new Set(['/guide/config.html', '/zh/']),
    )

    expect(link).toBe('/zh/#options')
  })

  it('should derive the page path from the route path', () => {
    const link = resolveLocaleLink(
      route,
      {
        targetLocalePath: '/zh/',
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
    // the language of the target locale comes from the site locales
    expect(html).toContain('lang="zh-CN"')
    expect(html).toContain('hreflang="zh-CN"')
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
      site: { locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    expect(html).toContain('href="/zh/%E6%8C%87%E5%8D%97/config.html"')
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
      site: { locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    expect(html).toContain('href="/zh/guide/config.html"')
  })

  it('should link to the home page of the locale when the page is missing', async () => {
    const html = await renderLocaleLinks({
      '/guide/config.html': {},
      '/zh/': {},
    })

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh/guide/config.html')
  })

  it('should use the route locale path as the target of the language menu', async () => {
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
      site: { locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    expect(html).toContain('href="/guide/config.html"')
    expect(html).not.toContain('/zh-CN/')
  })

  it('should ignore the deprecated link of the locale', async () => {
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
      site: { locales: siteLocales },
      themeData: { locales: legacyThemeLocales },
    })

    expect(html).toContain('href="/guide/config.html"')
    expect(html).not.toContain('/zh-CN/')
  })

  it('should resolve the current language from the route locale', async () => {
    const html = await renderVuePress({
      page: {
        path: '/zh/guide/config.html',
        title: 'Config',
        data: { filePathRelative: 'zh/guide/config.md' },
      },
      rootComponent: CurrentLangProbe,
      site: { locales: siteLocales },
      themeData: { locales: legacyThemeLocales },
    })

    expect(html).toContain('data-current-label="简体中文"')
    expect(html).toContain('data-current-link="/zh/"')
    expect(html).not.toContain('/zh-CN/')
  })
})

describe('locale fallbacks', () => {
  const renderWithLegacyLocaleLink = async (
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
      site: { locales: siteLocales },
      themeData: { locales: legacyThemeLocales },
    })

  it('should fall back to the route locale path for the navbar title', async () => {
    const html = await renderWithLegacyLocaleLink(VPNavBarTitle)

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh-CN/')
  })

  it('should fall back to the route locale path for the 404 link', async () => {
    const html = await renderWithLegacyLocaleLink(NotFound)

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh-CN/')
  })
})

describe(useThemeLocales, () => {
  it('should read the language of the locale from the site locales', async () => {
    const html = await renderVuePress({
      page: { path: '/', title: 'Home' },
      rootComponent: LocaleLangProbe,
      site: { locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    expect(html).toContain('data-path="/" lang="en-US"')
    expect(html).toContain('data-path="/zh/" lang="zh-CN"')
  })

  it('should ignore the deprecated language of a theme locale', async () => {
    const html = await renderVuePress({
      page: { path: '/', title: 'Home' },
      rootComponent: LocaleLangProbe,
      site: { locales: siteLocales },
      themeData: { locales: legacyThemeLocales },
    })

    expect(html).toContain('data-path="/" lang="en-US"')
    expect(html).toContain('data-path="/zh/" lang="zh-CN"')
    expect(html).not.toContain('lang="fr-FR"')
    expect(html).not.toContain('lang="ja-JP"')
  })
})
