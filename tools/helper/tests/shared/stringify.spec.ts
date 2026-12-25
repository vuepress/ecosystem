import { describe, expect, it } from 'vitest'

import { stringifyVueProp } from '../../src/shared/stringify.js'

describe(stringifyVueProp, () => {
  it('serializes a value as JSON', () => {
    expect(stringifyVueProp({ text: 'hello' })).toBe('{"text":"hello"}')
  })

  it('escapes ampersands before single quotes', () => {
    expect(stringifyVueProp({ text: "'5 & '6" })).toBe(
      '{"text":"&#39;5 &#38; &#39;6"}',
    )
  })

  it('serializes values without a JSON representation as null', () => {
    const noop = (): undefined => undefined

    expect(stringifyVueProp(undefined)).toBe('null')
    expect(stringifyVueProp(noop)).toBe('null')
    expect(stringifyVueProp(Symbol('value'))).toBe('null')
    expect(stringifyVueProp({ value: undefined })).toBe('{}')
    expect(stringifyVueProp([undefined, noop, Symbol('value')])).toBe(
      '[null,null,null]',
    )
  })
})
