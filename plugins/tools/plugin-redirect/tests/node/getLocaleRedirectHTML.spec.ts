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
  locales = availableLocales,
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
    locales,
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

describe('generated locale redirect HTML with script syntax in its values', () => {
  // split so that the interpolation is data, not a template placeholder
  const interpolation = ['`$', '{alert(1)}'].join('')

  it('keeps a locale path containing quotes, backticks and markup as data', () => {
    const localePath = `/a"b${interpolation}/</script><script>alert(2)</script>/`
    const html = buildHTML(
      { config: { '/': ['en-US'], [localePath]: ['xx-XX'] } },
      '/',
      [localePath],
    )

    expect(html).not.toContain('</script><script>')
    expect(extractScript(html)).not.toContain('</script>')
    expect(redirectTo(html, ['xx-XX'])).toBe(
      `https://example.com${localePath}page.html`,
    )
  })

  it('keeps the default locale containing markup as data', () => {
    const localePath = '/</script><script>alert(2)</script>/'
    const html = buildHTML(
      {
        config: { '/': ['en-US'], [localePath]: ['xx-XX'] },
        defaultLocale: localePath,
      },
      '/',
      [localePath],
    )

    expect(html).not.toContain('</script><script>')
    expect(extractScript(html)).not.toContain('</script>')
    expect(redirectTo(html, ['fr-FR'])).toBe(
      `https://example.com${localePath}page.html`,
    )
  })

  it('keeps a base containing script syntax as data', () => {
    const base = `/b${interpolation}</script><script>alert(2)</script>/`
    const html = buildHTML({}, base)

    expect(html).not.toContain('</script><script>')
    expect(extractScript(html)).not.toContain('</script>')
    expect(redirectTo(html, ['zh-CN'], { pathname: `${base}page.html` })).toBe(
      `https://example.com/b${interpolation}</script><script>alert(2)</script>/zh/page.html`,
    )
  })

  it('escapes line and paragraph separators in a locale path', () => {
    const localePath = '/\u2028\u2029/'
    const html = buildHTML(
      { config: { '/': ['en-US'], [localePath]: ['xx-XX'] } },
      '/',
      [localePath],
    )

    expect(extractScript(html)).not.toContain('\u2028')
    expect(extractScript(html)).not.toContain('\u2029')
    expect(redirectTo(html, ['xx-XX'])).toBe(
      `https://example.com${localePath}page.html`,
    )
  })
})
