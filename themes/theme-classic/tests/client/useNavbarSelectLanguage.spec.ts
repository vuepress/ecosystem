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

  it('should find the matching page of a percent-encoded route path', async () => {
    const html = await renderVuePress({
      clientConfigs,
      page: { path: '/zh/%E6%8C%87%E5%8D%97/', title: '指南' },
      rootComponent: LanguageTree,
      routes: { '/指南/': {} },
      site,
      themeData,
    })

    // the route path of a hard refresh is percent-encoded, while the route
    // table is decoded, so the matching page is found and the link keeps the
    // encoded form of the current path
    expect(html).toContain(
      [
        'English | /%E6%8C%87%E5%8D%97/',
        '中文 | active | /zh/%E6%8C%87%E5%8D%97/',
      ].join('\n'),
    )
  })
})
