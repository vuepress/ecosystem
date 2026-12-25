import { readFileSync } from 'node:fs'

import { compileString } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

interface CssRule {
  body: string
  selectors: string[]
}

const { css } = compileString(
  readFileSync(
    new URL('../../src/client/styles/sr-only.scss', import.meta.url),
    'utf-8',
  ),
)

const parseRules = (source: string): CssRule[] =>
  [...source.matchAll(/(?<selector>[^{}]+)\{(?<body>[^{}]*)\}/gu)].map(
    ({ groups }) => ({
      body: groups?.body ?? '',
      selectors: (groups?.selector ?? '')
        .split(',')
        .map((selector) => selector.trim()),
    }),
  )

const extractBlock = (source: string, marker: string): string => {
  const markerStart = source.indexOf(marker)
  const blockStart = source.indexOf('{', markerStart)

  if (markerStart === -1 || blockStart === -1)
    throw new Error(`The block ${marker} is missing`)

  let depth = 0

  for (let index = blockStart; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') depth -= 1

    if (depth === 0) return source.slice(blockStart + 1, index)
  }

  throw new Error(`The block ${marker} is unclosed`)
}

const screenRules = parseRules(extractBlock(css, '@media screen'))
const printRules = parseRules(extractBlock(css, '@media print'))

const findRule = (rules: CssRule[], selector: string): CssRule => {
  const rule = rules.find(({ selectors }) => selectors.includes(selector))

  if (!rule) throw new Error(`The expected rule ${selector} is missing`)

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

describe('sr-only styles', () => {
  it('should clip the element with a supported clip-path value', () => {
    const rule = findRule(screenRules, '.sr-only')

    expect(declarationValue(rule.body, 'position')).toBe('absolute')
    expect(declarationValue(rule.body, 'overflow')).toBe('hidden')
    // `clip-path: rect()` is only supported by Chrome/Edge 116+, Firefox 117+
    // and Safari 17.2+, all newer than the build targets, so those browsers
    // drop the declaration and leave the element unclipped.
    expect(declarationValue(rule.body, 'clip-path')).toBe('inset(50%)')
    expect(css).not.toMatch(/clip-path\s*:\s*rect\(/u)
  })

  it('should keep the accessible text on a single line', () => {
    const rule = findRule(screenRules, '.sr-only')

    // The element is 1px wide, so without `nowrap` multi-word text wraps word
    // by word and some screen readers announce the broken lines.
    expect(declarationValue(rule.body, 'white-space')).toBe('nowrap')
  })

  it('should hide the element when printing', () => {
    const rule = findRule(printRules, '.sr-only')

    expect(declarationValue(rule.body, 'display')).toBe('none')
  })
})
