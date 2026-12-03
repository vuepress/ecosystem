import { expectTypeOf, it } from 'vitest'

import type { DeepRequired } from '../../src/shared/types.js'

it('makes properties required while preserving readonly arrays', () => {
  expectTypeOf<DeepRequired<{ list?: readonly string[] }>>().toEqualTypeOf<{
    list: readonly string[]
  }>()

  expectTypeOf<DeepRequired<{ list: readonly string[] }>>().toEqualTypeOf<{
    list: readonly string[]
  }>()

  expectTypeOf<
    DeepRequired<{ list: readonly { name?: string }[] }>
  >().toEqualTypeOf<{ list: readonly { name: string }[] }>()
})

it('keeps mutable arrays', () => {
  expectTypeOf<DeepRequired<{ list?: string[] }>>().toEqualTypeOf<{
    list: string[]
  }>()

  expectTypeOf<DeepRequired<{ list: { name?: string }[] }>>().toEqualTypeOf<{
    list: { name: string }[]
  }>()
})
