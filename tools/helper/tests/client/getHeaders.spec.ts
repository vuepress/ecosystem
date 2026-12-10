import { describe, expect, it } from 'vitest'

import type { HeaderItem } from '../../src/client/utils/getHeaders.js'
import { resolveHeaders } from '../../src/client/utils/getHeaders.js'

const createHeaderItem = (level: number, title: string): HeaderItem => ({
  element: {} as HTMLHeadingElement,
  level,
  title,
  slug: title.toLowerCase(),
  link: `#${title.toLowerCase()}`,
  children: [],
})

describe('resolve headers', () => {
  it('should not mutate the given header items', () => {
    const h2 = createHeaderItem(2, 'A')
    const h3 = createHeaderItem(3, 'A.1')

    const result = resolveHeaders([h2, h3], 'deep')

    expect(result).toHaveLength(1)
    expect(result[0].children).toHaveLength(1)
    expect(result[0].element).toBe(h2.element)
    expect(result[0].children[0].element).toBe(h3.element)
    expect(h2.children).toStrictEqual([])
    expect(h3.children).toStrictEqual([])
  })

  it('should not reuse the given header items when nesting', () => {
    const h2 = createHeaderItem(2, 'A')
    const h3 = createHeaderItem(3, 'A.1')

    const result = resolveHeaders([h2, h3], 'deep')

    expect(result[0]).not.toBe(h2)
    expect(result[0].children[0]).not.toBe(h3)
  })

  it('should filter headers and nest them by level', () => {
    const items = [
      createHeaderItem(1, 'Title'),
      createHeaderItem(2, 'A'),
      createHeaderItem(3, 'A.1'),
      createHeaderItem(3, 'A.2'),
      createHeaderItem(2, 'B'),
      createHeaderItem(4, 'Too deep'),
    ]

    const result = resolveHeaders(items, [2, 3])

    expect(result.map((header) => header.title)).toStrictEqual(['A', 'B'])
    expect(result[0].children.map((header) => header.title)).toStrictEqual([
      'A.1',
      'A.2',
    ])
    expect(result[1].children).toStrictEqual([])
  })

  it('should nest a header under the closest shallower level', () => {
    const items = [createHeaderItem(2, 'A'), createHeaderItem(4, 'D')]

    const result = resolveHeaders(items, [2, 4])

    expect(result).toHaveLength(1)
    expect(result[0].children.map((header) => header.title)).toStrictEqual([
      'D',
    ])
  })

  it('should return an empty list when levels is false', () => {
    const h2 = createHeaderItem(2, 'A')

    expect(resolveHeaders([h2], false)).toStrictEqual([])
    expect(h2.children).toStrictEqual([])
  })
})
