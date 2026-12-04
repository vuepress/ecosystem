import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const __dirname = import.meta.dirname
const FONTS_STYLE = path.resolve(__dirname, '../../src/client/styles/fonts.css')
const FONTS_DIR = path.resolve(__dirname, '../../src/client/fonts')

describe('theme-default fonts', () => {
  const css = readFileSync(FONTS_STYLE, 'utf8')

  it('should not load a font stylesheet from a third-party CDN', () => {
    expect(css).not.toMatch(/@import\s+(?:url\()?['"]?https?:/u)
    expect(css).not.toContain('fonts.googleapis.com')
  })

  it('should declare the self-hosted Inter subsets only', () => {
    const sources = [...css.matchAll(/url\('(?<source>[^']+)'\)/gu)].map(
      ([, source]) => source,
    )

    // the webfont is shipped as the local woff2 subsets of the package
    expect(sources.length).toBeGreaterThanOrEqual(16)
    expect(css).toMatch(/font-family:\s*Inter;/u)

    for (const source of sources) {
      expect(source.startsWith('../fonts/')).toBe(true)
      expect(existsSync(path.resolve(FONTS_DIR, path.basename(source)))).toBe(
        true,
      )
    }
  })
})
