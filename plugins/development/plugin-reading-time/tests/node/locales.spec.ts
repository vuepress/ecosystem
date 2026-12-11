import { describe, expect, it } from 'vitest'

import { readingTimeLocaleInfo } from '../../src/node/locales.js'

describe('plugin-reading-time > node > locales', () => {
  it('should ship every ukrainian locale code', () => {
    const entry = readingTimeLocaleInfo.find(([localeCodes]) =>
      localeCodes.includes('uk'),
    )

    expect(entry?.[0]).toStrictEqual(['uk', 'uk-UA'])
    expect(entry?.[1].word).toContain('$word')
  })
})
