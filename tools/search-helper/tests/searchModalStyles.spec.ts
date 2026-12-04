import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

// The stylesheet is the only place where these declarations live, so its
// content is asserted directly: a browser silently drops an invalid `env()`
// function and ignores an unknown animation name, which cannot be observed
// through the DOM, so a CSS regression test is the only way to catch them.
const stylePath = new URL(
  '../src/client/styles/search-modal.scss',
  import.meta.url,
)

const style = readFileSync(stylePath, 'utf8')

// `animation` accepts the name anywhere in the shorthand, so every token
// that is not a time, a timing function or a keyword is treated as a name
const animationKeywords = new Set([
  'alternate',
  'alternate-reverse',
  'backwards',
  'both',
  'ease',
  'ease-in',
  'ease-in-out',
  'ease-out',
  'forwards',
  'infinite',
  'linear',
  'none',
  'normal',
  'paused',
  'reverse',
  'running',
  'step-end',
  'step-start',
])

const isTime = (token: string): boolean => /^\d+(?:\.\d+)?m?s$/u.test(token)

const isFunction = (token: string): boolean =>
  /^(?:cubic-bezier|linear|steps)\(/u.test(token)

const isAnimationName = (token: string): boolean =>
  !isTime(token) && !isFunction(token) && !animationKeywords.has(token)

describe('search modal styles', () => {
  it('should only use valid safe area inset env() functions', () => {
    // `env(--safe-area-inset-*)` is invalid, browsers ignore the declaration
    expect(style).not.toContain('env(--')
    expect(style).toContain('env(safe-area-inset-top)')
    expect(style).toContain('env(safe-area-inset-right)')
    expect(style).toContain('env(safe-area-inset-bottom)')
    expect(style).toContain('env(safe-area-inset-left)')
  })

  it('should define every animation it references', () => {
    const values = [
      ...style.matchAll(/animation(?:-name)?:\s*(?<value>[^;]+);/gu),
    ].map(([, value]) => value.trim())

    expect(values.length).toBeGreaterThan(0)

    const names = values.flatMap((value) =>
      value.split(/\s+/u).filter((token) => isAnimationName(token)),
    )

    expect(names.length).toBeGreaterThan(0)

    names.forEach((name) => {
      expect(style).toContain(`@keyframes ${name}`)
    })
  })
})
