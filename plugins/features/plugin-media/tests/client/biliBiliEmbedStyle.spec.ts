import { readFileSync } from 'node:fs'

import { compileString } from 'sass-embedded'
import { describe, expect, it } from 'vitest'

const { css } = compileString(
  readFileSync(
    new URL('../../src/client/styles/bili-bili-embed.scss', import.meta.url),
    'utf-8',
  ),
)

describe('bilibili embed styles', () => {
  it('should not reserve the player height when printing', () => {
    // The final height is set inline, so the print rule has to win over it
    expect(css).toMatch(
      /@media print\s*\{\s*\.vp-bilibili\s*\{[^}]*height:\s*auto\s*!important/u,
    )
  })

  it('should hide the player when printing', () => {
    expect(css).toMatch(
      /@media print\s*\{\s*\.vp-bilibili \.vp-bilibili-iframe\s*\{[^}]*display:\s*none/u,
    )
  })
})
