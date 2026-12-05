import type { TestRouteOptions } from '@vuepress/test-utils/client'
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { createClientConfigs } from './utils.js'

const siteLocales = {
  '/': { title: 'My Site', lang: 'en-US' },
  '/zh/': { title: '我的站点', lang: 'zh-CN' },
}

const themeLocales = {
  '/': { label: 'English', lang: 'en-US' },
  '/zh/': { label: '中文', lang: 'zh-CN', link: '/zh/' },
}

const guideRoutes: Record<string, TestRouteOptions> = {
  '/': { pageData: { path: '/', title: 'Home' }, meta: { title: 'Home' } },
  '/guide/': {
    pageData: { path: '/guide/', title: 'Guide' },
    meta: { title: 'Guide' },
  },
}

describe('theme link props', () => {
  it('should keep the alternate rel of the language links on internal routes', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: { path: '/', title: 'Home' },
      routes: guideRoutes,
      site: { title: 'My Site', locales: siteLocales },
      themeData: { locales: themeLocales },
    })

    expect(html).toMatch(/<a[^>]*href="\/zh\/"[^>]*hreflang="zh-CN"[^>]*/u)
    expect(html).toMatch(/<a[^>]*href="\/zh\/"[^>]*rel="alternate"[^>]*/u)
  })

  it('should open an internal hero action in a new tab when it targets one', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/',
        title: 'Home',
        frontmatter: {
          type: 'home',
          hero: {
            name: 'VuePress',
            tagline: 'The official themes and plugins',
            actions: [
              { text: 'Stable', link: '/guide/' },
              { text: 'Beta', link: '/guide/', target: '_blank' },
            ],
          },
        },
      },
      routes: guideRoutes,
      site: { title: 'My Site' },
      themeData: {},
    })

    expect(html).toMatch(/<a[^>]*href="\/guide\/"[^>]*target="_blank"[^>]*/u)
    expect(html).toMatch(/<a[^>]*href="\/guide\/"[^>]*rel="noreferrer"[^>]*/u)
  })

  it('should treat a protocol-relative logo link as an external link', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: { path: '/', title: 'Home' },
      routes: guideRoutes,
      site: { title: 'My Site' },
      themeData: {
        logoLink: {
          link: '//example.com/docs',
          rel: 'noopener',
          target: '_blank',
        },
      },
    })

    expect(html).toMatch(/<a[^>]*href="\/\/example\.com\/docs"[^>]*/u)
    expect(html).toMatch(/class="title"[^>]*target="_blank"/u)
    expect(html).toMatch(/class="title"[^>]*rel="noopener"/u)
  })
})
