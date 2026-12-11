import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import { useNavbarSelectLanguage } from '../../src/client/composables/useNavbarSelectLanguage.js'
import themeClassicClientConfig from '../../src/client/config.js'

const clientConfigs = [themeDataClientConfig, themeClassicClientConfig]

/** Render the language dropdown as one readable line per item */
const LanguageTree = defineComponent({
  name: 'TestLanguageTree',
  setup(): () => VNode {
    const navbar = useNavbarSelectLanguage()

    return () =>
      h(
        'pre',
        navbar.value
          .flatMap((item) => ('children' in item ? item.children : [item]))
          .map((item) =>
            'activeMatch' in item
              ? `${item.text} | active | ${item.link}`
              : `${item.text} | ${'link' in item ? item.link : ''}`,
          )
          .join('\n'),
      )
  },
})

const site = {
  locales: {
    '/': { lang: 'en-US', title: 'My Site' },
    '/zh/': { lang: 'zh-CN', title: '我的站点' },
  },
  title: 'My Site',
}

const themeData = {
  locales: {
    '/': { selectLanguageName: 'English', selectLanguageText: 'Languages' },
    '/zh/': { selectLanguageName: '中文', selectLanguageText: '语言' },
  },
}

describe(useNavbarSelectLanguage, () => {
  it('should mark the current locale when the locales share the same lang', async () => {
    const html = await renderVuePress({
      clientConfigs,
      page: { path: '/zh/guide/', title: '指南' },
      rootComponent: LanguageTree,
      routes: { '/guide/': {} },
      site: {
        locales: {
          '/': { lang: 'en-US', title: 'My Site' },
          // a locale may repeat the default `lang` of the site
          '/zh/': { lang: 'en-US', title: '我的站点' },
        },
        title: 'My Site',
      },
      themeData,
    })

    // only the locale of the current route is marked, the other one links to
    // the matching page of the target locale
    expect(html).toContain(
      ['English | /guide/', '中文 | active | /zh/guide/'].join('\n'),
    )
  })

  it('should resolve the matching page of a non-ASCII locale', async () => {
    const html = await renderVuePress({
      clientConfigs,
      page: { path: '/%E4%B8%AD%E6%96%87/guide/', title: '指南' },
      rootComponent: LanguageTree,
      routes: { '/guide/': {}, '/%E4%B8%AD%E6%96%87/guide/': {} },
      site: {
        locales: {
          '/': { lang: 'en-US', title: 'My Site' },
          '/中文/': { lang: 'zh-CN', title: '我的站点' },
        },
        title: 'My Site',
      },
      themeData: {
        locales: {
          '/': { selectLanguageName: 'English' },
          '/中文/': { selectLanguageName: '中文' },
        },
      },
    })

    // the locale path is decoded, while the current path of a hard refresh is
    // percent-encoded, so the target path is decoded before being replaced
    expect(html).toContain(
      ['English | /guide/', '中文 | active | /%E4%B8%AD%E6%96%87/guide/'].join(
        '\n',
      ),
    )
  })

  it('should link to the matching page of a non-ASCII target locale', async () => {
    const html = await renderVuePress({
      clientConfigs,
      page: { path: '/guide/', title: 'Guide' },
      rootComponent: LanguageTree,
      routes: { '/guide/': {}, '/%E4%B8%AD%E6%96%87/guide/': {} },
      site: {
        locales: {
          '/': { lang: 'en-US', title: 'My Site' },
          '/中文/': { lang: 'zh-CN', title: '我的站点' },
        },
        title: 'My Site',
      },
      themeData: {
        locales: {
          '/': { selectLanguageName: 'English' },
          '/中文/': { selectLanguageName: '中文' },
        },
      },
    })

    // the target locale path is decoded, while the route table stores the
    // percent-encoded page paths
    expect(html).toContain(
      ['English | active | /guide/', '中文 | /中文/guide/'].join('\n'),
    )
  })

  it('should find the matching page of a percent-encoded route path', async () => {
    const html = await renderVuePress({
      clientConfigs,
      page: { path: '/zh/%E6%8C%87%E5%8D%97/', title: '指南' },
      rootComponent: LanguageTree,
      routes: { '/%E6%8C%87%E5%8D%97/': {} },
      site,
      themeData,
    })

    // the route path of a hard refresh and the route table are percent-encoded
    // while the locale path is decoded, so the matching page is found
    expect(html).toContain(
      ['English | /指南/', '中文 | active | /zh/%E6%8C%87%E5%8D%97/'].join(
        '\n',
      ),
    )
  })
})
