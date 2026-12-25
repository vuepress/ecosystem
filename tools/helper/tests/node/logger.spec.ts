import { describe, expect, it, vi } from 'vitest'

import { Logger } from '../../src/node/utils/logger.js'

const { oraOptions } = vi.hoisted(() => ({ oraOptions: [] as unknown[] }))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('vuepress/utils', () => ({
  colors: {
    blue: (text: string): string => `<blue>${text}</blue>`,
    green: (text: string): string => `<green>${text}</green>`,
    yellow: (text: string): string => `<yellow>${text}</yellow>`,
    red: (text: string): string => `<red>${text}</red>`,
  },
  ora: (options: unknown): Record<string, () => void> => {
    oraOptions.push(options)

    const noop = (): void => {}

    return { info: noop, succeed: noop, warn: noop, fail: noop }
  },
}))

describe('logger', () => {
  it('should not add a prefix when the logger has no name', () => {
    oraOptions.length = 0

    new Logger().info('Hello')

    expect(oraOptions).toHaveLength(1)
    expect(oraOptions[0]).toMatchObject({ prefixText: '' })
  })

  it('should not add a prefix when loading without a name', () => {
    oraOptions.length = 0

    new Logger().load('Loading')

    expect(oraOptions).toHaveLength(1)
    expect(oraOptions[0]).toMatchObject({ prefixText: '' })
  })

  it('should prefix the text with the colored logger name', () => {
    oraOptions.length = 0

    new Logger('helper').info('Hello')

    expect(oraOptions).toHaveLength(1)
    expect(oraOptions[0]).toMatchObject({ prefixText: '<blue>helper: </blue>' })
  })
})
