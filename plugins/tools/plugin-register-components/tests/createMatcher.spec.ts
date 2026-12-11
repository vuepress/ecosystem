import { describe, expect, it } from 'vitest'

import { createMatcher } from '../src/node/createMatcher.js'

describe('plugin-register-components > node > createMatcher', () => {
  it('should match a path with Windows separators', () => {
    const matcher = createMatcher(['components/**/*.vue'])

    expect(matcher('components/guide/Foo.vue')).toBe(true)
    expect(matcher(String.raw`components\guide\Foo.vue`)).toBe(true)
  })

  it('should apply negative patterns to a path with Windows separators', () => {
    const matcher = createMatcher(['**/*.vue', '!components/guide/*.vue'])

    expect(matcher('components/guide/Foo.vue')).toBe(false)
    expect(matcher(String.raw`components\guide\Foo.vue`)).toBe(false)
  })
})
