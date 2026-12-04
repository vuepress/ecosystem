import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

// The stylesheet is the only place where these declarations live, so its
// content is the observable behavior here: a browser silently drops an
// invalid `env()` function and an unknown animation name.
const stylePath = new URL(
  '../src/client/styles/search-modal.scss',
  import.meta.url,
)

const style = readFileSync(stylePath, 'utf8')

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
    const animationValues = [
      ...style.matchAll(/animation:\s*(?<value>[^;]+);/gu),
    ].map(([, value]) => value.trim())

    expect(animationValues.length).toBeGreaterThan(0)

    for (const value of animationValues) {
      // the animation name is the last word of the shorthand
      const name = value.split(/\s+/u).at(-1)!

      expect(style).toContain(`@keyframes ${name}`)
    }
  })
})
