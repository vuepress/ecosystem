import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vitest'

import { getLocaleRedirectHTML } from '../../src/node/generate/getLocaleRedirectHTML.js'
import type { RedirectBehaviorConfig } from '../../src/shared/index.js'

const config = {
  '/': ['en-US'],
  '/de/': ['de-DE'],
  '/zh/': ['zh-CN'],
}

// only the non-root locales exposing the page reach the generated file
const availableLocales = ['/de/', '/zh/']

const buildHTML = (
  options: Partial<RedirectBehaviorConfig> = {},
  base = '/',
): string =>
  getLocaleRedirectHTML(
    {
      autoLocale: true,
      config,
      defaultBehavior: 'defaultLocale',
      defaultLocale: '/',
      localeFallback: true,
      ...options,
    },
    availableLocales,
    base,
  )

// the generated HTML always uses a lowercase `<script>`, the `i` flag only
// keeps static analysis (CodeQL `js/bad-tag-filter`) from flagging this helper
const extractScript = (html: string): string =>
  /<script>(?<code>[\s\S]+?)<\/script>/iu.exec(html)!.groups!.code

const redirectTo = (
  html: string,
  languages: string[],
  { pathname = '/page.html', search = '', hash = '' } = {},
): string => {
  const location = {
    hash,
    href: '',
    origin: 'https://example.com',
    pathname,
    search,
  }

  runInNewContext(extractScript(html), {
    location,
    window: { location, navigator: { languages } },
  })

  return location.href
}

describe('generated locale redirect HTML', () => {
  it('redirects to the page of a matched locale', () => {
    const html = buildHTML()

    expect(redirectTo(html, ['zh-CN'], { hash: '#title' })).toBe(
      'https://example.com/zh/page.html#title',
    )
  })

  it('keeps the query string of a matched locale redirect', () => {
    const html = buildHTML()

    expect(
      redirectTo(html, ['zh-CN'], { search: '?a=1&b=2', hash: '#title' }),
    ).toBe('https://example.com/zh/page.html?a=1&b=2#title')
  })

  it('keeps the query string without a hash', () => {
    const html = buildHTML()

    expect(redirectTo(html, ['zh-CN'], { search: '?a=1' })).toBe(
      'https://example.com/zh/page.html?a=1',
    )
  })

  it('keeps an encoded query string as is', () => {
    const html = buildHTML()

    expect(
      redirectTo(html, ['zh-CN'], { search: '?q=%E4%B8%AD%20x&r=a%26b' }),
    ).toBe('https://example.com/zh/page.html?q=%E4%B8%AD%20x&r=a%26b')
  })

  it('keeps the query string under a non-root base', () => {
    const html = buildHTML({}, '/docs/')

    expect(
      redirectTo(html, ['zh-CN'], {
        pathname: '/docs/page.html',
        search: '?a=1',
        hash: '#title',
      }),
    ).toBe('https://example.com/docs/zh/page.html?a=1#title')
  })

  it('does not add a question mark when the source has no query string', () => {
    const html = buildHTML()

    expect(redirectTo(html, ['zh-CN'], { hash: '#title' })).toBe(
      'https://example.com/zh/page.html#title',
    )
  })

  it('treats a bare question mark as an empty query string', () => {
    const html = buildHTML()

    expect(redirectTo(html, ['zh-CN'], { search: '?' })).toBe(
      'https://example.com/zh/page.html',
    )
  })

  it('keeps the query string when redirecting to the default locale page', () => {
    const html = buildHTML({ defaultLocale: '/zh/' })

    expect(
      redirectTo(html, ['fr-FR'], { search: '?a=1', hash: '#title' }),
    ).toBe('https://example.com/zh/page.html?a=1#title')
  })

  it('redirects to the default locale page when it exists', () => {
    const html = buildHTML({ defaultLocale: '/zh/' })

    expect(redirectTo(html, ['fr-FR'])).toBe('https://example.com/zh/page.html')
  })

  it('falls back to the first available locale page when the default locale has no page', () => {
    // the root locale is never part of availableLocales, so a site using the
    // default `defaultLocale: '/'` always falls back
    const html = buildHTML({ defaultLocale: '/' })

    expect(redirectTo(html, ['fr-FR'])).toBe('https://example.com/de/page.html')
  })
})
