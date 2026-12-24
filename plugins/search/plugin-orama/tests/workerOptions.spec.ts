import { describe, expect, it } from 'vitest'

import type { WorkerSearchOptions } from '../src/shared/index.js'

describe('worker search options', () => {
  it('should accept a declarative sortBy object', () => {
    const options: WorkerSearchOptions = {
      sortBy: { property: 'heading', order: 'ASC' },
    }

    expect(options.sortBy).toStrictEqual({
      property: 'heading',
      order: 'ASC',
    })
  })

  it('should reject a custom comparator function', () => {
    const options: WorkerSearchOptions = {
      // @ts-expect-error: custom comparator functions can not be transferred to the worker
      sortBy: () => 0,
    }

    expect(options.sortBy).toBeTypeOf('function')
  })
})
