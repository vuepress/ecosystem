import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const packageDir = path.resolve(import.meta.dirname, '../..')

const { sideEffects } = JSON.parse(
  readFileSync(path.join(packageDir, 'package.json'), 'utf-8'),
) as { sideEffects: string[] }

// `tsdown.config.ts` copies `src/client/styles` into `dist/client/styles` as is
const stylesDir = path.join(packageDir, 'src/client/styles')

const getPublishedStyles = (): string[] =>
  readdirSync(stylesDir, { encoding: 'utf8', recursive: true })
    .filter((file) => file.endsWith('.scss'))
    .map((file) => `./dist/client/styles/${file.split(path.sep).join('/')}`)

describe('side effects', () => {
  it('should keep every published stylesheet out of tree-shaking', () => {
    const styles = getPublishedStyles()

    expect(styles.length).toBeGreaterThan(0)

    // stylesheets are imported for their CSS only, so a bundler may drop any
    // import that is not declared as a side effect
    for (const style of styles) {
      expect(
        sideEffects.some((pattern) => path.matchesGlob(style, pattern)),
        `${style} is not matched by any sideEffects pattern`,
      ).toBe(true)
    }
  })
})
