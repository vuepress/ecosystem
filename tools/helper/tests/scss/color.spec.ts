import { fileURLToPath } from 'node:url'

import { compileString } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

const SCSS_DIR = fileURLToPath(new URL('../../scss/', import.meta.url))

interface CompileResult {
  css: string
  warnings: string[]
}

const compileCache = new Map<string, CompileResult>()

const compileScss = (source: string): CompileResult => {
  const cached = compileCache.get(source)

  if (cached) return cached

  const warnings: string[] = []
  const { css } = compileString(`@use 'helper' as *;\n${source}`, {
    loadPaths: [SCSS_DIR],
    logger: {
      warn: (message) => {
        warnings.push(message)
      },
    },
  })

  const result = { css, warnings }

  compileCache.set(source, result)

  return result
}

const compilePalette = (color: string): CompileResult =>
  compileScss(`:root { @include color-palette('accent', ${color}); }`)

const parseDeclarations = (css: string): Record<string, string> =>
  Object.fromEntries(
    [...css.matchAll(/(?<name>--[\w-]+):\s*(?<value>[^;]+);/gu)].map(
      (match) => [match.groups?.name ?? '', match.groups?.value.trim() ?? ''],
    ),
  )

interface ParsedColor {
  channels: [number, number, number]
  alpha?: number
}

const parseColor = (value: string): ParsedColor => {
  const match =
    /^rgb\((?<red>[\d.]+)%, (?<green>[\d.]+)%, (?<blue>[\d.]+)%\)$/u.exec(
      value,
    ) ??
    /^rgba\((?<red>[\d.]+)%, (?<green>[\d.]+)%, (?<blue>[\d.]+)%, (?<alpha>[\d.]+)\)$/u.exec(
      value,
    )

  if (!match?.groups)
    throw new Error(`Expected an rgb() or rgba() color, got: ${value}`)

  const parseChannel = (channel: string | undefined): number => {
    const parsed = Number(channel)

    if (!Number.isFinite(parsed))
      throw new TypeError(`Expected a numeric color channel, got: ${channel}`)

    return parsed
  }

  return {
    channels: [
      parseChannel(match.groups.red),
      parseChannel(match.groups.green),
      parseChannel(match.groups.blue),
    ],
    alpha:
      match.groups.alpha === undefined
        ? undefined
        : parseChannel(match.groups.alpha),
  }
}

const getSaturation = ([red, green, blue]: [
  number,
  number,
  number,
]): number => {
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 200
  const delta = (max - min) / 100

  if (delta === 0) return 0

  return (delta / (1 - Math.abs(2 * lightness - 1))) * 100
}

const expectValidColor = (value: string): ParsedColor => {
  const color = parseColor(value)
  const tolerance = 1e-9

  for (const channel of color.channels) {
    expect(channel).toBeGreaterThanOrEqual(0 - tolerance)
    expect(channel).toBeLessThanOrEqual(100 + tolerance)
  }

  expect(getSaturation(color.channels)).toBeGreaterThanOrEqual(0 - tolerance)
  expect(getSaturation(color.channels)).toBeLessThanOrEqual(100 + tolerance)

  return color
}

const getPaletteDeclarations = (
  color: string,
): { declarations: Record<string, string>; warnings: string[] } => {
  const { css, warnings } = compilePalette(color)

  return { declarations: parseDeclarations(css), warnings }
}

describe('scss color helpers', { timeout: 30_000 }, () => {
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

      expectValidColor(declarations['--vp-c-accent-hover'])
      expectValidColor(declarations['--vp-c-accent-bg'])
      expectValidColor(declarations['--vp-c-accent-soft'])
    }
  })

  it('maps achromatic modern colors to neutral grays', () => {
    for (const [legacyColor, modernColor] of [
      ['#fff', 'oklch(100% 0 0)'],
      ['#000', 'oklch(0% 0 0)'],
      ['#fff', 'oklch(100% 0 none)'],
    ]) {
      const legacy = getPaletteDeclarations(legacyColor)
      const modern = getPaletteDeclarations(modernColor)

      expect(modern.warnings).toStrictEqual([])

      for (const name of [
        '--vp-c-accent-hover',
        '--vp-c-accent-bg',
        '--vp-c-accent-soft',
      ]) {
        const generated = modern.declarations[name]
        const parsed = expectValidColor(generated)

        expect(generated).toBe(legacy.declarations[name])
        expect(parsed.channels[0]).toBe(parsed.channels[1])
        expect(parsed.channels[1]).toBe(parsed.channels[2])
        expect(getSaturation(parsed.channels)).toBe(0)
      }
    }

    const white = getPaletteDeclarations('oklch(100% 0 0)').declarations

    expect(white['--vp-c-accent-hover']).toBe('rgb(83%, 83%, 83%)')
    expect(white['--vp-c-accent-bg']).toBe('rgb(63.735%, 63.735%, 63.735%)')
    expect(white['--vp-c-accent-soft']).toBe('rgba(70%, 70%, 70%, 0.6)')
  })

  it('gamut-maps out-of-gamut modern colors to valid rgb colors', () => {
    for (const [color, expectedBase] of [
      ['oklch(60% 0.4 30)', 'oklch(60% 0.4 30deg)'],
      ['color(display-p3 1 0 0)', 'color(display-p3 1 0 0)'],
      ['color(rec2020 0.8 0.2 0.2)', 'color(rec2020 0.8 0.2 0.2)'],
    ]) {
      const { declarations, warnings } = getPaletteDeclarations(color)

      expect(warnings).toStrictEqual([])
      expect(declarations['--vp-c-accent']).toBe(expectedBase)

      for (const name of [
        '--vp-c-accent-hover',
        '--vp-c-accent-bg',
        '--vp-c-accent-soft',
      ]) {
        expect(declarations[name]).not.toMatch(/^hsla?\(/u)

        expectValidColor(declarations[name])
      }
    }
  })

  it('handles alpha and missing hue channels in modern colors', () => {
    const opaque = getPaletteDeclarations('oklch(70% 0.1 200)')
    const translucent = getPaletteDeclarations('oklch(70% 0.1 200 / 0.5)')
    const alphaNone = getPaletteDeclarations('oklch(70% 0.1 200 / none)')
    const hueZero = getPaletteDeclarations('oklch(70% 0.1 0)')
    const hueNone = getPaletteDeclarations('oklch(70% 0.1 none)')

    expect(translucent.warnings).toStrictEqual([])
    expect(alphaNone.warnings).toStrictEqual([])
    expect(hueZero.warnings).toStrictEqual([])
    expect(hueNone.warnings).toStrictEqual([])
    expect(translucent.declarations['--vp-c-accent']).toBe(
      'oklch(70% 0.1 200deg / 0.5)',
    )
    expect(alphaNone.declarations['--vp-c-accent']).toBe(
      'oklch(70% 0.1 200deg / none)',
    )
    expect(hueZero.declarations['--vp-c-accent']).toBe('oklch(70% 0.1 0deg)')
    expect(hueNone.declarations['--vp-c-accent']).toBe('oklch(70% 0.1 none)')

    for (const [legacy, modern] of [
      [opaque, translucent],
      [opaque, alphaNone],
      [hueZero, hueNone],
    ]) {
      for (const name of [
        '--vp-c-accent-hover',
        '--vp-c-accent-bg',
        '--vp-c-accent-soft',
      ]) {
        expect(modern.declarations[name]).toBe(legacy.declarations[name])

        expectValidColor(modern.declarations[name])
      }
    }
  })
})
