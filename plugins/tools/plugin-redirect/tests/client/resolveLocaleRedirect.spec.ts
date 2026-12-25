import { describe, expect, it } from 'vitest'

import { resolveLocaleRedirect } from '../../src/client/utils/resolveLocaleRedirect.js'
import type { RedirectBehaviorConfig } from '../../src/shared/index.js'

const config: RedirectBehaviorConfig = {
  autoLocale: true,
  config: { '/': ['en-US'], '/zh/': ['zh-CN'] },
  defaultBehavior: 'defaultLocale',
  defaultLocale: '/',
  localeFallback: true,
}

const resolve = (
  options: Partial<Parameters<typeof resolveLocaleRedirect>[0]> = {},
): string | null =>
  resolveLocaleRedirect({
    defaultBehavior: config.defaultBehavior,
    defaultLocalePath: config.defaultLocale,
    languages: ['zh-CN'],
    localeEntries: Object.entries(config.config),
    localeFallback: config.localeFallback,
    routeFullPath: '/foo.html',
    routePath: '/foo.html',
    routePaths: ['/', '/zh/', '/zh/foo.html'],
    ...options,
  })

describe('resolving the auto locale redirect', () => {
  it('redirects a non-root page to the page of the matched locale', () => {
    expect(resolve()).toBe('/zh/foo.html')
  })

  it('prefers the matched language over the default locale when both have the page', () => {
    expect(
      resolve({
        defaultLocalePath: '/en/',
        localeEntries: [
          ['/en/', ['en-US']],
          ['/zh/', ['zh-CN']],
        ],
        routePaths: ['/en/foo.html', '/zh/foo.html'],
      }),
    ).toBe('/zh/foo.html')
  })

  it('keeps the query and the hash of the current route', () => {
    expect(resolve({ routeFullPath: '/foo.html?from=dev#section' })).toBe(
      '/zh/foo.html?from=dev#section',
    )
  })

  it('redirects the root path to the homepage of the matched locale', () => {
    expect(
      resolve({
        routeFullPath: '/',
        routePath: '/',
        routePaths: ['/', '/zh/'],
      }),
    ).toBe('/zh/')
  })

  it('falls back to the first locale having the page when no language matches', () => {
    expect(
      resolve({ languages: ['fr-FR'], routePaths: ['/zh/foo.html'] }),
    ).toBe('/zh/foo.html')
  })

  it('falls back to another preferred language when localeFallback is enabled', () => {
    expect(
      resolve({
        languages: ['ja-JP', 'zh-CN'],
        localeEntries: [
          ['/ja/', ['ja-JP']],
          ['/zh/', ['zh-CN']],
        ],
        routePaths: ['/zh/foo.html'],
      }),
    ).toBe('/zh/foo.html')
  })

  it('keeps the first matching locale when localeFallback is disabled', () => {
    expect(
      resolve({
        defaultBehavior: '404',
        languages: ['ja-JP', 'zh-CN'],
        localeEntries: [
          ['/ja/', ['ja-JP']],
          ['/zh/', ['zh-CN']],
        ],
        localeFallback: false,
        routePaths: ['/zh/foo.html'],
      }),
    ).toBe('/ja/foo.html')
  })

  it('redirects to the locale homepage when the page is missing', () => {
    expect(
      resolve({
        defaultBehavior: 'homepage',
        languages: ['ja-JP'],
        localeEntries: [['/ja/', ['ja-JP']]],
        localeFallback: false,
        routePaths: ['/zh/foo.html'],
      }),
    ).toBe('/ja/')
  })

  it('redirects to the default locale page when the page is missing', () => {
    expect(
      resolve({
        defaultBehavior: 'defaultLocale',
        defaultLocalePath: '/zh/',
        languages: ['ja-JP'],
        localeEntries: [['/ja/', ['ja-JP']]],
        localeFallback: false,
        routePaths: ['/zh/foo.html'],
      }),
    ).toBe('/zh/foo.html')
  })

  it('falls back to the first locale page when the default locale misses it too', () => {
    expect(
      resolve({
        defaultBehavior: 'defaultLocale',
        defaultLocalePath: '/en/',
        languages: ['ja-JP'],
        localeEntries: [
          ['/en/', ['en-US']],
          ['/ja/', ['ja-JP']],
          ['/zh/', ['zh-CN']],
        ],
        localeFallback: false,
        routePaths: ['/zh/foo.html'],
      }),
    ).toBe('/zh/foo.html')
  })

  it('redirects to the 404 page when no locale is available', () => {
    expect(resolve({ languages: ['fr-FR'], routePaths: [] })).toBe('/404.html')
  })

  it('stays on the 404 page instead of redirecting again', () => {
    expect(
      resolve({
        languages: ['fr-FR'],
        routeFullPath: '/404.html',
        routePath: '/404.html',
        routePaths: [],
      }),
    ).toBeNull()
  })
})
