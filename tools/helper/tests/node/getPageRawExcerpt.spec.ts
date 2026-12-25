import { describe, expect, it, vi } from 'vitest'

import { getPageRawExcerpt } from '../../src/node/page/excerpt.js'

interface MatterOptions {
  excerpt?: boolean
  excerpt_separator?: string
}

interface MatterResult {
  excerpt?: string
}

type MatterFn = (content: string, options?: MatterOptions) => MatterResult

const { matterCalls } = vi.hoisted(() => ({
  matterCalls: [] as string[],
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock -- no type declarations
vi.mock('gray-matter', async () => {
  const actual = await vi.importActual<{ default: MatterFn }>('gray-matter')

  return {
    default: (content: string, options?: MatterOptions): MatterResult => {
      matterCalls.push(content)

      return actual.default(content, options)
    },
  }
})

describe(getPageRawExcerpt, () => {
  it('should not parse content without the separator', () => {
    matterCalls.length = 0

    expect(
      getPageRawExcerpt('# Title\n\ncontent', '<!-- more -->'),
    ).toBeUndefined()
    expect(matterCalls).toHaveLength(0)
  })

  it('should return the content before the separator', () => {
    matterCalls.length = 0

    expect(
      getPageRawExcerpt(
        '# Title\n\nfirst\n<!-- more -->\nsecond',
        '<!-- more -->',
      ),
    ).toBe('# Title\n\nfirst\n')
    expect(matterCalls).toHaveLength(1)
  })

  it('should use the default separator', () => {
    matterCalls.length = 0

    expect(getPageRawExcerpt('first\n<!-- more -->\nsecond')).toBe('first\n')
    expect(matterCalls).toHaveLength(1)
  })

  it('should support a custom separator', () => {
    matterCalls.length = 0

    expect(
      getPageRawExcerpt('first\n<!-- cut -->\nsecond', '<!-- cut -->'),
    ).toBe('first\n')
    expect(matterCalls).toHaveLength(1)
  })
})
