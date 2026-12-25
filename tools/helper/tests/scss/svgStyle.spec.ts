import { fileURLToPath } from 'node:url'

import { compileString } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

const SCSS_FUNCTIONS_DIR = fileURLToPath(
  new URL('../../scss/functions/', import.meta.url),
)

const DATA_URL_PREFIX = 'data:image/svg+xml;utf8,'

const extractDataUrl = (css: string): string => {
  const declaration = css
    .split('\n')
    .find((line) => line.includes('background-image:'))

  if (!declaration) throw new Error('The data url is missing')

  const start = declaration.indexOf('url(')
  const end = declaration.lastIndexOf(')')

  if (start === -1 || end <= start) throw new Error('The data url is missing')

  const value = declaration.slice(start + 4, end).trim()
  const quote = value.startsWith('"') || value.startsWith("'") ? value[0] : ''

  return quote ? value.slice(1, -1) : value
}

const compileSvg = (
  svg: string,
): { css: string; url: string; decoded: string } => {
  const source = [
    "@use 'svg';",
    `.icon { background-image: svg.encode-svg(${JSON.stringify(svg)}); }`,
  ].join('\n')
  const { css } = compileString(source, {
    loadPaths: [SCSS_FUNCTIONS_DIR],
  })
  const url = extractDataUrl(css)

  if (!url.startsWith(DATA_URL_PREFIX))
    throw new Error(`Unexpected data url prefix: ${url.slice(0, 32)}`)

  return {
    css,
    url,
    decoded: decodeURIComponent(url.slice(DATA_URL_PREFIX.length)),
  }
}

describe('encode-svg', () => {
  it('should keep double-quoted attributes intact when they contain apostrophes', () => {
    const svg =
      '<svg aria-label="Bob\'s icon" font-family="\'Fira Code\', monospace"><path d="M0 0h10v10H0z"/></svg>'
    const { css, url, decoded } = compileSvg(svg)

    expect(decoded).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" aria-label="Bob\'s icon" font-family="\'Fira Code\', monospace"><path d="M0 0h10v10H0z"/></svg>',
    )
    // Double quotes are percent-encoded instead of being replaced with single
    // quotes, and apostrophes cannot terminate the XML attribute.
    expect(url).toContain('aria-label=%22Bob%27s icon%22')
    expect(url).toContain('font-family=%22%27Fira Code%27, monospace%22')
    expect(css).not.toContain("aria-label='")
  })

  it('should encode ampersands and keep XML entities decodable', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg"><text>Tom &amp; Jerry</text><text>A & B</text></svg>'
    const { url, decoded } = compileSvg(svg)

    expect(decoded).toBe(svg)
    expect(url).toContain('Tom %26amp; Jerry')
    expect(url).toContain('A %26 B')
    expect(url).not.toContain('&')
  })

  it('should encode percent signs before the other characters', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="100%"><style>.a{fill:#fff}</style></svg>'
    const { url, decoded } = compileSvg(svg)

    expect(decoded).toBe(svg)
    expect(url).toContain('width=%22100%25%22')
    expect(url).toContain('%7Bfill:%23fff%7D')
  })
})
