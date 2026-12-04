import { describe, expect, it } from 'vitest'

import { parseCatalog } from '../../src/utils/parseCatalog.js'

describe(parseCatalog, () => {
  it('should parse the entries of the catalog field', () => {
    expect(
      parseCatalog(`\
packages:
  - tools/*

catalog:
  '@vuepress/bundler-vite': 2.0.0-rc.33
  sass-embedded: ^1.108.2
  vue: ~3.5.46 # pinned for compatibility
catalogPrune: true
`),
    ).toStrictEqual({
      '@vuepress/bundler-vite': '2.0.0-rc.33',
      'sass-embedded': '^1.108.2',
      'vue': '~3.5.46',
    })
  })

  it('should support quoted values', () => {
    expect(
      parseCatalog(`\
catalog:
  vue: "^3.5.46"
  vuepress: '2.0.0-rc.33'
`),
    ).toStrictEqual({ vue: '^3.5.46', vuepress: '2.0.0-rc.33' })
  })

  it('should ignore the entries outside the catalog block', () => {
    expect(
      parseCatalog(`\
overrides:
  sass-embedded: ^1.0.0
catalog:
  vue: ^3.5.46
peerDependencyRules:
  allowedVersions:
    vue: ^3.0.0
`),
    ).toStrictEqual({ vue: '^3.5.46' })
  })

  it('should return an empty catalog when there is no catalog block', () => {
    expect(parseCatalog('packages:\n  - tools/*\n')).toStrictEqual({})
    expect(parseCatalog('')).toStrictEqual({})
  })
})
