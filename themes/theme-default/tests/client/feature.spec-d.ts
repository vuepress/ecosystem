import { expectTypeOf, it } from 'vitest'

import type { ThemeFeature } from '../../src/client/composables/useThemePageData.js'

it('allows the details of a feature to be a list', () => {
  expectTypeOf<ThemeFeature['details']>().toEqualTypeOf<string | string[]>()
})
