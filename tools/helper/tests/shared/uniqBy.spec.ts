import { describe, expect, it } from 'vitest'

import { uniqBy } from '../../src/shared/uniqBy.js'

describe(uniqBy, () => {
  it('should remove the duplicated items by the key', () => {
    expect(
      uniqBy([{ id: 1 }, { id: 2 }, { id: 1 }], (item) => item.id),
    ).toStrictEqual([{ id: 1 }, { id: 2 }])
  })

  it('should keep the first item of every key', () => {
    expect(uniqBy(['a1', 'b1', 'a2'], (item) => item[0])).toStrictEqual([
      'a1',
      'b1',
    ])
  })

  it('should accept a readonly array', () => {
    const items = ['a1', 'b1', 'a2'] as const

    expect(uniqBy(items, (item) => item[0])).toStrictEqual(['a1', 'b1'])
  })
})
