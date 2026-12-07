import { expectTypeOf, it } from 'vitest'

// oxlint-disable-next-line import/no-unassigned-import
import '../../src/client/composables/declare.js'

it('accepts both page view and custom event entries', () => {
  expectTypeOf<
    | ['_trackPageview', '/']
    | ['_trackEvent', 'category', 'action', 'label', 'value']
  >().toExtend<NonNullable<Window['_hmt']>[number]>()
})
