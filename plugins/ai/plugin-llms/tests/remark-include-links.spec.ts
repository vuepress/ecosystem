import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { remark } from 'remark'
import { describe, expect, it } from 'vitest'

import { remarkInclude } from '../src/node/remark-plugins/remarkInclude.js'

const options = {
  deep: false,
  resolveImagePath: true,
  resolveLinkPath: true,
  resolvePath: (filepath: string): string => filepath,
  useComment: true,
}

const createFixture = (): {
  dir: string
  guideDir: string
  sharedDir: string
} => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-plugin-llms-'))
  const guideDir = path.join(dir, 'guide')
  const sharedDir = path.join(dir, 'shared')

  mkdirSync(guideDir)
  mkdirSync(sharedDir)

  writeFileSync(
    path.join(sharedDir, 'inc.md'),
    [
      '[Relative link](./bar.md)',
      '![Relative image](./img.png)',
      '[Parent link](../other.md)',
      '[Anchor link](./bar.md#section)',
      '[External link](https://example.com/a.md)',
      '<a href="./html.md">HTML link</a>',
      '<img src="./img-html.png">',
      '',
    ].join('\n'),
  )

  return { dir, guideDir, sharedDir }
}

describe('@vuepress/plugin-llms > remarkInclude > relative paths', () => {
  it('should resolve links and images relative to the page directory', async () => {
    const { dir, guideDir } = createFixture()

    try {
      const result = String(
        await remark()
          .use(remarkInclude(guideDir, options))
          .process('<!-- @include: ../shared/inc.md -->'),
      )

      expect(result).toContain('[Relative link](../shared/bar.md)')
      expect(result).toContain('![Relative image](../shared/img.png)')
      expect(result).toContain('[Parent link](../other.md)')
      expect(result).toContain('[Anchor link](../shared/bar.md#section)')
      expect(result).toContain('[External link](https://example.com/a.md)')
      expect(result).toContain('<a href="../shared/html.md">')
      expect(result).toContain('<img src="../shared/img-html.png">')
      // The page directory name must not leak into the resolved URLs.
      expect(result).not.toContain(path.basename(process.cwd()))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should keep the `./` prefix for links in the same directory', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-plugin-llms-'))

    try {
      writeFileSync(
        path.join(dir, 'inc.md'),
        ['[Same directory](./bar.md)', ''].join('\n'),
      )

      const result = String(
        await remark()
          .use(remarkInclude(dir, options))
          .process('<!-- @include: ./inc.md -->'),
      )

      expect(result).toContain('[Same directory](./bar.md)')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
