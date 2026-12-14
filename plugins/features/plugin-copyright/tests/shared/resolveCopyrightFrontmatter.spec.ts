import { describe, expect, it } from 'vitest'

import type {
  CopyrightFrontmatterOptions,
  CopyrightPluginFrontmatter,
} from '../../src/shared/index.js'
import { resolveCopyrightFrontmatter } from '../../src/shared/index.js'

// `copy` is the deprecated alias, which must keep working
const legacyFrontmatter = (
  copy: boolean | CopyrightFrontmatterOptions,
): CopyrightPluginFrontmatter => ({
  // oxlint-disable-next-line typescript/no-deprecated
  copy,
})

describe(resolveCopyrightFrontmatter, () => {
  it('should return undefined when neither key is set', () => {
    expect(resolveCopyrightFrontmatter({})).toBeUndefined()
  })

  it('should read the `copyright` key', () => {
    expect(resolveCopyrightFrontmatter({ copyright: true })).toBe(true)
    expect(
      resolveCopyrightFrontmatter({ copyright: { triggerLength: 200 } }),
    ).toStrictEqual({ triggerLength: 200 })
  })

  it('should keep reading the legacy `copy` key', () => {
    expect(resolveCopyrightFrontmatter(legacyFrontmatter(true))).toBe(true)
    expect(
      resolveCopyrightFrontmatter(legacyFrontmatter({ maxLength: 50 })),
    ).toStrictEqual({ maxLength: 50 })
  })

  it('should prefer `copyright` over `copy` when both are set', () => {
    expect(
      resolveCopyrightFrontmatter({
        copyright: false,
        ...legacyFrontmatter(true),
      }),
    ).toBe(false)
    expect(
      resolveCopyrightFrontmatter({
        copyright: { disableCopy: true },
        ...legacyFrontmatter(false),
      }),
    ).toStrictEqual({ disableCopy: true })
  })
})
