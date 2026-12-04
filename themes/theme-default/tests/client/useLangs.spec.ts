import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { VNode } from 'vue'

const { resolveLocaleLink, useLangs } =
  await import('../../src/client/composables/useLangs.js')
const { useThemeLocales } =
  await import('../../src/client/composables/useThemeLocalePath.js')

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
      'guide/config.md',
      {
        targetLocaleLink: '/zh/',
        currentLocaleLink: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/guide/config.html']),
    )

    expect(link).toBe('/zh/guide/config.html')
  })

  it('should keep the query and the hash of the current page', () => {
    const link = resolveLocaleLink(route, 'guide/config.md', {
      targetLocaleLink: '/zh/',
      currentLocaleLink: '/',
      linkToCorrespondingPage: true,
    })

    expect(link).toBe('/zh/guide/config.html#options')
  })

  it('should fall back to the home page of the target locale', () => {
    const link = resolveLocaleLink(
      route,
      'guide/config.md',
      {
        targetLocaleLink: '/zh/',
        currentLocaleLink: '/',
        linkToCorrespondingPage: true,
      },
      new Set(['/guide/config.html', '/zh/']),
    )

    expect(link).toBe('/zh/')
  })

  it('should not append the page path when it is disabled', () => {
    const link = resolveLocaleLink(
      route,
      'guide/config.md',
      {
        targetLocaleLink: '/zh/',
        currentLocaleLink: '/',
        linkToCorrespondingPage: false,
      },
      new Set(['/guide/config.html', '/zh/']),
    )

    expect(link).toBe('/zh/#options')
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

  it('should link to the home page of the locale when the page is missing', async () => {
    const html = await renderLocaleLinks({
      '/guide/config.html': {},
      '/zh/': {},
    })

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('/zh/guide/config.html')
  })
})

const LocaleLangProbe = defineComponent({
  setup() {
    const themeLocales = useThemeLocales()

    return (): VNode =>
      h(
        'div',
        Object.entries(themeLocales.value).map(([path, locale]) =>
          h('span', { 'data-path': path, 'lang': locale.lang }),
        ),
      )
  },
})

describe(useThemeLocales, () => {
  it('should fall back to the language of the target site locale', async () => {
    const html = await renderVuePress({
      page: { path: '/', title: 'Home' },
      rootComponent: LocaleLangProbe,
      site: {
        locales: {
          '/': { title: 'My Site', lang: 'en-US' },
          '/zh/': { title: '我的站点', lang: 'zh-CN' },
        },
      },
      themeData: {
        locales: {
          '/': { label: 'English' },
          '/zh/': { label: '中文' },
        },
      },
    })

    expect(html).toContain('data-path="/" lang="en-US"')
    expect(html).toContain('data-path="/zh/" lang="zh-CN"')
  })
})
