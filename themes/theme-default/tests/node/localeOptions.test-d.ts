import { describe, expectTypeOf, it } from 'vitest'

import type { LocaleConfig } from '../../src/shared/index.js'

describe('locale options', () => {
  it('should not accept the deprecated link of a locale', () => {
    expectTypeOf<LocaleConfig['link']>().toBeNever()
  })

  it('should not accept the deprecated language of a locale', () => {
    expectTypeOf<LocaleConfig['lang']>().toBeNever()
  })
})
