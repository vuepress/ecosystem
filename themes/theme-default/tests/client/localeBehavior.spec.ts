// @vitest-environment happy-dom
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { VNode } from 'vue'

import { useRouteLocale, useSiteLocaleData } from 'vuepress/client'

import VPNavTranslations from '../../src/client/components/VPNavTranslations.vue'
import { createClientConfigs, stubThemeI18n } from './utils.js'

const siteLocales = {
  '/': { title: 'My Site', lang: 'en-US' },
  '/zh/': { title: '我的站点', lang: 'zh-CN' },
}

const themeLocales = {
  '/': { label: 'English' },
  '/zh/': { label: '简体中文' },
}

// the deprecated `link` and `lang` are still accepted from a JavaScript config,
// but they must not affect the language menu
const legacyThemeLocales = {
  '/': { label: 'English', lang: 'fr-FR', link: '/' },
  '/zh/': { label: '简体中文', lang: 'ja-JP', link: '/zh-CN/' },
} as unknown as typeof themeLocales

const MENU_ROUTES = {
  '/guide/': {},
  '/zh/guide/': {},
}

const NavTranslations = defineComponent({
  setup(): () => VNode {
    return (): VNode => h(VPNavTranslations, { screen: true })
  },
})

// the VuePress client sets the `lang` of the document from these values
const LocaleSourceProbe = defineComponent({
  setup(): () => VNode {
    const siteLocaleData = useSiteLocaleData()
    const routeLocale = useRouteLocale()

    return (): VNode =>
      h('div', {
        'data-route-locale': routeLocale.value,
        'data-site-lang': siteLocaleData.value.lang,
      })
  },
})

const renderMenu = async (options: {
  base?: string
  pagePath: string
  routes?: Record<string, unknown>
  siteLocales?: typeof siteLocales
  themeLocales?: typeof themeLocales
}): Promise<string> =>
  renderVuePress({
    base: options.base,
    clientConfigs: await createClientConfigs(),
    page: { path: options.pagePath, title: 'Page' },
    rootComponent: NavTranslations,
    routes: (options.routes ?? MENU_ROUTES) as never,
    site: { title: 'My Site', locales: options.siteLocales ?? siteLocales },
    themeData: { locales: options.themeLocales ?? themeLocales },
  })

describe('locale behavior', () => {
  it('should show the current language from the route locale', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderMenu({ pagePath: '/zh/guide/' })

    // the label of the current language is shown in the menu button
    expect(html).toContain('简体中文')
    // the menu lists the other languages only, this is the page in English
    expect(html).toContain('href="/guide/"')
    expect(html).not.toContain('href="/zh/"')
  })

  it('should keep the corresponding page of the target locale when it exists', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderMenu({ pagePath: '/guide/' })

    expect(html).toContain('href="/zh/guide/"')
  })

  it('should link to the home page of the target locale when the translation is missing', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderMenu({
      pagePath: '/guide/',
      routes: { '/guide/': {}, '/zh/': {} },
    })

    expect(html).toContain('href="/zh/"')
    expect(html).not.toContain('href="/zh/guide/"')
  })

  it('should use the locale key as the menu target when a deprecated link is passed', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderMenu({
      pagePath: '/guide/',
      themeLocales: legacyThemeLocales,
    })

    expect(html).toContain('href="/zh/guide/"')
    expect(html).not.toContain('/zh-CN/')
  })

  it('should render the menu target as a site route', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderMenu({ pagePath: '/guide/' })

    // a site base is prepended at build time by `RouteLink`, it never leaks into
    // the locale path computed by the theme
    expect(html).toContain('href="/zh/guide/"')
  })

  it('should hide the language menu with a single locale', async () => {
    stubThemeI18n(['en-US'])

    const html = await renderMenu({
      pagePath: '/guide/',
      routes: { '/guide/': {} },
      siteLocales: { '/': siteLocales['/'] },
      themeLocales: { '/': themeLocales['/'] },
    })

    expect(html).not.toContain('vp-nav-translations')
  })

  it('should read the language of the page from the site locales', async () => {
    stubThemeI18n(['en-US', 'zh-CN'])

    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      page: { path: '/zh/guide/', title: 'Page' },
      rootComponent: LocaleSourceProbe,
      routes: MENU_ROUTES as never,
      site: { title: '我的站点', locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    // the VuePress client takes the language of the document from the site
    // locale data, the theme does not declare it any more
    expect(html).toContain('data-route-locale="/zh/"')
    expect(html).toContain('data-site-lang="zh-CN"')
  })
})
