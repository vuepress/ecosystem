import { describe, expect, it } from 'vitest'

import { KNOWN_THEME_COMMANDS } from '../../src/config/index.js'
import { normalizeThemeName } from '../../src/utils/normalizeThemeName.js'

describe('theme command registry', () => {
  // The lookup happens with the normalized theme name, so the keys must be
  // package names rather than short names.
  it('should be keyed by normalized theme package names', () => {
    const keys = Object.keys(KNOWN_THEME_COMMANDS)

    expect(keys.length).toBeGreaterThan(0)

    for (const key of keys) expect(normalizeThemeName(key)).toBe(key)
  })

  it('should resolve a known theme from its short name', () => {
    expect(KNOWN_THEME_COMMANDS[normalizeThemeName('hope')]).toBe(
      'vuepress-theme-hope',
    )
  })
})
