import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const FONTS_STYLE = path.resolve(
  import.meta.dirname,
  '../../src/client/styles/fonts.css',
)
const FONTS_DIR = path.resolve(import.meta.dirname, '../../src/client/fonts')

describe('theme-default fonts', () => {
  const css = readFileSync(FONTS_STYLE, 'utf8')

  it('should not load a font stylesheet from a third-party CDN', () => {
    expect(css).not.toMatch(/https?:\/\//u)
    expect(css).not.toContain('fonts.googleapis.com')
  })

  it('should declare the self-hosted Inter subsets only', () => {
    const sources = [
      ...css.matchAll(/url\(\s*['"]?(?<source>[^'")]+)['"]?\s*\)/gu),
    ].map(([, source]) => source)

    // the webfont is shipped as the local woff2 subsets of the package, and
    // both the latin and the CJK font stacks depend on it
    expect(sources.length).toBeGreaterThanOrEqual(32)
    expect(css).toMatch(/font-family:\s*Inter;/u)
    expect(css).toMatch(/font-family:\s*'Inter Core';/u)

    for (const source of sources) {
      const resolvedSource = path.resolve(path.dirname(FONTS_STYLE), source)

      expect(resolvedSource.startsWith(FONTS_DIR)).toBe(true)
      expect(existsSync(resolvedSource)).toBe(true)
    }
  })
})
