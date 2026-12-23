import { fileURLToPath } from 'node:url'

import { compileString } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

const SCSS_DIR = fileURLToPath(new URL('../../scss/', import.meta.url))

interface CompileResult {
  css: string
  warnings: string[]
}

const compileScss = (source: string): CompileResult => {
  const warnings: string[] = []
  const { css } = compileString(`@use 'helper' as *;\n${source}`, {
    loadPaths: [SCSS_DIR],
    logger: {
      warn: (message) => {
        warnings.push(message)
      },
    },
  })

  return { css, warnings }
}

const compilePalette = (color: string): CompileResult =>
  compileScss(`:root { @include color-palette('accent', ${color}); }`)

const parseDeclarations = (css: string): Record<string, string> =>
  Object.fromEntries(
    [...css.matchAll(/(?<name>--[\w-]+):\s*(?<value>[^;]+);/gu)].map(
      (match) => [match.groups?.name ?? '', match.groups?.value.trim() ?? ''],
    ),
  )

describe('scss color helpers', () => {
  it('does not emit comments when the helper is used', () => {
    const { css } = compileScss('.consumer { color: red; }')

    expect(css).toContain('.consumer')
    expect(css).not.toContain('By adjusting the brightness of a color')
    expect(css).not.toContain('Mixins for color palette')
    expect(css).not.toContain('/**')
  })

  it('keeps the legacy palette values', () => {
    const { css, warnings } = compilePalette('#5086a1')
    const declarations = parseDeclarations(css)

    expect(warnings).toStrictEqual([])
    expect(declarations['--vp-c-accent']).toBe('#5086a1')
    expect(declarations['--vp-c-accent-hover']).toBe(
      'rgb(41.5076560085%, 61.1262061671%, 70.9354812464%)',
    )
    expect(declarations['--vp-c-accent-bg']).toBe(
      'rgb(55.0842223578%, 70.149141567%, 77.6816011716%)',
    )
    expect(declarations['--vp-c-accent-soft']).toBe(
      'rgba(47.1454722968%, 64.8730778619%, 73.7368806444%, 0.2725)',
    )
  })

  it('compiles CSS Color 4 colors without warnings', () => {
    for (const [color, expectedBase] of [
      ['oklch(70% 0.1 200)', 'oklch(70% 0.1 200deg)'],
      ['lab(50% 20 -30)', 'lab(50% 20 -30)'],
      ['color(display-p3 0.5 0.6 0.7)', 'color(display-p3 0.5 0.6 0.7)'],
    ]) {
      const { css, warnings } = compilePalette(color)
      const declarations = parseDeclarations(css)

      expect(warnings).toStrictEqual([])
      expect(declarations['--vp-c-accent']).toBe(expectedBase)
      expect(declarations['--vp-c-accent-hover']).toMatch(
        /^rgb\([\d.]+%, [\d.]+%, [\d.]+%\)$/u,
      )
      expect(declarations['--vp-c-accent-bg']).toMatch(
        /^rgb\([\d.]+%, [\d.]+%, [\d.]+%\)$/u,
      )
      expect(declarations['--vp-c-accent-soft']).toMatch(
        /^rgba\([\d.]+%, [\d.]+%, [\d.]+%, [\d.]+\)$/u,
      )
    }
  })
})
