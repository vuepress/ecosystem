import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { compileString, NodePackageImporter } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

interface CssRule {
  body: string
  selectors: string[]
}

const STYLES_DIR = fileURLToPath(
  new URL('../../src/client/styles/', import.meta.url),
)

const source = readFileSync(
  new URL('../../src/client/styles/changelog.scss', import.meta.url),
  'utf-8',
)

const { css } = compileString(source, {
  importers: [new NodePackageImporter(STYLES_DIR)],
})

const rules: CssRule[] = [
  ...css.matchAll(/(?<selector>[^{}]+)\{(?<body>[^{}]*)\}/gu),
].map(({ groups }) => ({
  body: groups?.body ?? '',
  selectors: (groups?.selector ?? '')
    .split(',')
    .map((selector) => selector.trim()),
}))

const findRule = (selectors: string[]): CssRule => {
  const rule = rules.find((candidate) =>
    selectors.every((selector) => candidate.selectors.includes(selector)),
  )

  if (!rule) throw new Error('The expected rule is missing in the css')

  return rule
}

const declarationValue = (body: string, property: string): string => {
  const match = new RegExp(
    `(?:^|[{;])\\s*${property}\\s*:\\s*(?<value>[^;}]+)`,
    'mu',
  ).exec(body)

  if (!match?.groups?.value) throw new Error(`Missing the ${property} value`)

  return match.groups.value.trim()
}

describe('git changelog styles', () => {
  it('should follow the text direction when placing the item icon', () => {
    const itemRule = findRule([
      '.vp-changelog-item-tag',
      '.vp-changelog-item-commit',
    ])
    const iconRule = findRule([
      '.vp-changelog-item-tag::before',
      '.vp-changelog-item-commit::before',
    ])

    // The icon is absolutely positioned against the item.
    expect(itemRule.body).toMatch(/position:\s*relative/u)

    // The item reserves its space with a logical padding, so the offset of the
    // icon has to be logical as well. A physical `left` keeps the icon on the
    // left of the item in RTL, where the text starts from the right, so the
    // icon overlaps the text.
    expect(declarationValue(itemRule.body, 'padding-inline-start')).toMatch(
      /^[1-9][\d.]*(?:px|rem|em)$/u,
    )
    expect(declarationValue(iconRule.body, 'inset-inline-start')).toMatch(
      /^0(?:px)?$/u,
    )
    expect(iconRule.body).not.toMatch(/(?:^|[{;])\s*(?:left|right)\s*:/mu)
  })
})
