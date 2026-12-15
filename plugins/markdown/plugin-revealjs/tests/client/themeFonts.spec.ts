import { fileURLToPath } from 'node:url'

import { compile } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

const themes = ['auto', 'black', 'black-contrast', 'white', 'white-contrast']
const allThemes = [
  'auto',
  'beige',
  'black',
  'black-contrast',
  'blood',
  'dracula',
  'league',
  'moon',
  'night',
  'serif',
  'simple',
  'sky',
  'solarized',
  'white',
  'white-contrast',
]
const genericFamilies = [
  'cursive',
  'fantasy',
  'monospace',
  'sans-serif',
  'serif',
  'system-ui',
]

const compileTheme = (theme: string): string =>
  compile(
    fileURLToPath(
      new URL(`../../src/client/styles/themes/${theme}.scss`, import.meta.url),
    ),
  ).css

describe('revealjs theme fonts', () => {
  it.each(themes)('keeps the Source Sans 3 family quoted in %s', (theme) => {
    const css = compileTheme(theme)

    expect(css).toContain('--r-main-font: "Source Sans 3"')
    expect(css).toContain('--r-heading-font: "Source Sans 3"')
  })

  it.each(allThemes)('keeps generic font families unquoted in %s', (theme) => {
    const css = compileTheme(theme)
    const fontValues = [
      ...css.matchAll(/--r-(?:main|heading)-font:[^;]+/gu),
    ].map((match) => match[0])

    expect(fontValues.length).toBeGreaterThan(0)

    for (const value of fontValues) {
      for (const family of genericFamilies)
        expect(value).not.toContain(`"${family}"`)
    }
  })
})
