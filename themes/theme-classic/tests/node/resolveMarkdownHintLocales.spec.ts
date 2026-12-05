import { describe, expect, it } from 'vitest'

import { resolveMarkdownHintLocales } from '../../src/node/utils/resolveMarkdownHintLocales.js'

describe(resolveMarkdownHintLocales, () => {
  it('should resolve the labels from the root options', () => {
    expect(
      resolveMarkdownHintLocales({
        locales: {},
        tip: 'Tip',
        warning: 'Warning',
        danger: 'Danger',
        important: 'Important',
        note: 'Note',
      }),
    ).toStrictEqual({
      '/': {
        tip: 'Tip',
        warning: 'Warning',
        caution: 'Danger',
        important: 'Important',
        note: 'Note',
      },
    })
  })

  it('should not let a locale inherit the labels of the root options', () => {
    expect(
      resolveMarkdownHintLocales({
        locales: {
          '/zh/': { warning: '注意' },
        },
        tip: 'Tip',
      }),
    ).toStrictEqual({
      '/': { tip: 'Tip' },
      '/zh/': { warning: '注意' },
    })
  })

  it('should prefer the labels of the "/" locale over the root options', () => {
    expect(
      resolveMarkdownHintLocales({
        locales: {
          '/': { tip: 'Locale Tip' },
        },
        tip: 'Root Tip',
      }),
    ).toStrictEqual({
      '/': { tip: 'Locale Tip' },
    })
  })

  it('should keep the labels of a locale when the root options have none', () => {
    expect(
      resolveMarkdownHintLocales({
        locales: {
          '/zh/': { note: '注意' },
        },
      }),
    ).toStrictEqual({
      '/zh/': { note: '注意' },
    })
  })

  it('should not resolve any locale when no label is customized', () => {
    expect(resolveMarkdownHintLocales({ locales: {} })).toStrictEqual({})
  })
})
