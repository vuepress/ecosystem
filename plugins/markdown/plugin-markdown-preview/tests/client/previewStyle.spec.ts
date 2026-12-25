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

const { css } = compileString(
  readFileSync(
    new URL('../../src/client/styles/vp-preview.scss', import.meta.url),
    'utf-8',
  ),
  { importers: [new NodePackageImporter(STYLES_DIR)] },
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

const rules = parseRules(css)
const nonLineNumberPreviewRules = rules
  .filter(({ selectors }) =>
    selectors.some((selector) => selector.startsWith('.vp-preview-code')),
  )
  .filter(({ selectors }) =>
    selectors.every((selector) => !selector.includes('.line-numbers-mode')),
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

const mobileRules = parseRules(extractBlock(css, '@media (max-width: 419px)'))

const findRule = (sourceRules: CssRule[], selector: string): CssRule => {
  const rule = sourceRules.find(({ selectors }) => selectors.includes(selector))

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

describe('preview styles', () => {
  it('should frame direct code blocks', () => {
    const rule = findRule(rules, '.vp-preview-code > div[class*=language-]')

    expect(declarationValue(rule.body, 'margin')).toBe('0')
    expect(declarationValue(rule.body, 'border-top')).toBe(
      'solid 1px var(--preview-c-divider)',
    )
    expect(declarationValue(rule.body, 'border-radius')).toBe(
      '0 0 var(--preview-border-radius) var(--preview-border-radius)',
    )
  })

  it('should frame title-wrapped code blocks without nested matches', () => {
    const wrapper = findRule(
      rules,
      '.vp-preview-code > .vp-code-block-with-title',
    )
    const titleBar = findRule(
      rules,
      '.vp-preview-code > .vp-code-block-with-title .vp-code-block-title-bar',
    )
    const block = findRule(
      rules,
      '.vp-preview-code > .vp-code-block-with-title > div[class*=language-]',
    )

    expect(declarationValue(wrapper.body, 'margin')).toBe('0')
    expect(declarationValue(wrapper.body, 'border-top')).toBe(
      'solid 1px var(--preview-c-divider)',
    )
    expect(declarationValue(titleBar.body, 'margin')).toBe('0 !important')
    expect(declarationValue(titleBar.body, 'border-radius')).toBe('0')
    expect(declarationValue(block.body, 'margin')).toBe('0')
    expect(declarationValue(block.body, 'border-radius')).toBe(
      '0 0 var(--preview-border-radius) var(--preview-border-radius)',
    )
    expect(
      rules.some(({ selectors }) =>
        selectors.includes('.vp-preview-code div[class*=language-]'),
      ),
    ).toBe(false)
  })

  it('should hide the line number gutter on mobile', () => {
    for (const block of [
      '> div[class*=language-].line-numbers-mode',
      '> .vp-code-block-with-title > div[class*=language-].line-numbers-mode',
    ]) {
      const blockRule = findRule(mobileRules, `.vp-preview-code ${block}`)
      const gutterRule = findRule(
        mobileRules,
        `.vp-preview-code ${block}::after`,
      )
      const numbersRule = findRule(
        mobileRules,
        `.vp-preview-code ${block} .vp-line-numbers`,
      )
      const codeRule = findRule(mobileRules, `.vp-preview-code ${block} code`)

      expect(declarationValue(blockRule.body, 'padding-left')).toBe(
        '0 !important',
      )
      expect(declarationValue(gutterRule.body, 'display')).toBe('none')
      expect(declarationValue(numbersRule.body, 'display')).toBe('none')
      expect(declarationValue(codeRule.body, 'padding-left')).toBe(
        'var(--code-padding-x)',
      )

      const docCodeRule = findRule(
        rules,
        `.vp-doc .vp-preview-code ${block} code`,
      )

      expect(declarationValue(docCodeRule.body, 'padding-left')).toBe('1.5rem')
    }

    expect(css).not.toContain('line-numbers-wrapper')
  })

  it('should reset the line number offset on mobile', () => {
    for (const block of [
      '> div[class*=language-].line-numbers-mode',
      '> .vp-code-block-with-title > div[class*=language-].line-numbers-mode',
    ]) {
      const preRule = findRule(mobileRules, `.vp-preview-code ${block} pre`)

      expect(declarationValue(preRule.body, 'margin-left')).toBe('0')
    }
  })

  it('should keep the highlighter padding on mobile', () => {
    expect(
      nonLineNumberPreviewRules.some(({ body }) =>
        /(?:^|[;{\s])padding(?:-[a-z-]+)?\s*:/u.test(body),
      ),
    ).toBe(false)
  })
})
