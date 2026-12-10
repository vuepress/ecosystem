import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

// the layout also contains route links (e.g. in the navbar), so the
// assertions must only look at the not-found action
const ACTION_RE = /<div class="action"[^>]*>(?<action>[\s\S]*?)<\/div>/u
const getActionHtml = (html: string): string =>
  ACTION_RE.exec(html)?.groups?.action ?? ''

describe('theme 404 page', () => {
  it('should render the default not-found content', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/missing.html',
        title: '404',
        frontmatter: { layout: 'NotFound' },
      },
      site: { title: 'My Site' },
      themeData: {},
    })

    expect(html).toContain('class="vp-theme-container"')
    expect(html).toContain('class="vp-not-found"')
    expect(html).toContain('PAGE NOT FOUND')
    expect(html).toContain('Take me home')
  })

  it('should render the not-found content of the current locale', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/zh/missing.html',
        title: '404',
        lang: 'zh-CN',
        frontmatter: { layout: 'NotFound' },
      },
      site: {
        locales: {
          '/': { lang: 'en-US' },
          '/zh/': { lang: 'zh-CN' },
        },
      },
      themeData: {
        locales: {
          '/zh/': {
            notFound: {
              title: '页面不存在',
              quote: '看起来我们进入了错误的链接。',
              linkText: '返回首页',
            },
          },
        },
      },
    })

    expect(html).toContain('class="vp-not-found"')
    expect(html).toContain('页面不存在')
    expect(html).toContain('看起来我们进入了错误的链接。')
    expect(html).toContain('返回首页')
  })

  it('should keep a non-http external not-found link as-is', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/missing.html',
        title: '404',
        frontmatter: { layout: 'NotFound' },
      },
      site: { title: 'My Site' },
      themeData: { notFound: { link: 'mailto:hello@example.com' } },
    })

    const action = getActionHtml(html)

    expect(action).toContain('href="mailto:hello@example.com"')
    expect(action).not.toContain('href="/mailto:hello@example.com"')
  })

  it('should keep a hash not-found link as-is', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/missing.html',
        title: '404',
        frontmatter: { layout: 'NotFound' },
      },
      site: { title: 'My Site' },
      themeData: { notFound: { link: '#top' } },
    })

    const action = getActionHtml(html)

    expect(action).toContain('href="#top"')
    expect(action).not.toContain('href="/#top"')
  })

  it('should navigate an internal not-found link through the router', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/missing.html',
        title: '404',
        frontmatter: { layout: 'NotFound' },
      },
      site: { title: 'My Site' },
      themeData: { notFound: { link: '/guide/' } },
    })

    const action = getActionHtml(html)

    expect(action).toContain('route-link')
    expect(action).toContain('href="/guide/"')
  })

  it('should navigate the default link through the router', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '',
      page: {
        path: '/missing.html',
        title: '404',
        frontmatter: { layout: 'NotFound' },
      },
      site: { title: 'My Site' },
      themeData: {},
    })

    const action = getActionHtml(html)

    expect(action).toContain('route-link')
    expect(action).toContain('href="/"')
  })
})
