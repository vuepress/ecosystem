import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { remark } from 'remark'
import { describe, expect, it } from 'vitest'

import { remarkInclude } from '../src/node/remark-plugins/remarkInclude.js'

const baseOptions = {
  deep: false,
  resolveImagePath: false,
  resolveLinkPath: false,
  resolvePath: (filepath: string): string => filepath,
  useComment: false,
} as const

const createFixture = (): { dir: string } => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-plugin-llms-'))

  writeFileSync(path.join(dir, 'a.md'), '## A\n\nalpha content\n')
  writeFileSync(path.join(dir, 'b.md'), '## B\n\nbeta content\n')

  return { dir }
}

const render = (
  source: string,
  cwd: string,
  useComment = false,
): Promise<string> =>
  remark()
    .use(remarkInclude(cwd, { ...baseOptions, useComment }))
    .process(source)
    .then(String)

describe('@vuepress/plugin-llms > remarkInclude > multiple directives', () => {
  it('should include every directive of the same paragraph', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('@include: ./a.md\n@include: ./b.md', dir)

      expect(result).toContain('## A')
      expect(result).toContain('alpha content')
      expect(result).toContain('## B')
      expect(result).toContain('beta content')
      expect(result).not.toContain('@include')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should keep the content surrounding the directives', async () => {
    const { dir } = createFixture()

    try {
      const result = await render(
        'intro\n@include: ./a.md\noutro\n\n@include: ./b.md',
        dir,
      )

      expect(result).toContain('intro')
      expect(result).toContain('alpha content')
      expect(result).toContain('outro')
      expect(result).toContain('beta content')
      expect(result.indexOf('intro')).toBeLessThan(
        result.indexOf('alpha content'),
      )
      expect(result.indexOf('alpha content')).toBeLessThan(
        result.indexOf('outro'),
      )
      expect(result.indexOf('outro')).toBeLessThan(
        result.indexOf('beta content'),
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should include multiple comment directives of the same paragraph', async () => {
    const { dir } = createFixture()

    try {
      const result = await render(
        '<!-- @include: ./a.md -->\n<!-- @include: ./b.md -->',
        dir,
        true,
      )

      expect(result).toContain('alpha content')
      expect(result).toContain('beta content')
      expect(result).not.toContain('@include')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('@vuepress/plugin-llms > remarkInclude > mixed directives', () => {
  it('should keep the surrounding content when a block comment precedes an inline directive', async () => {
    const { dir } = createFixture()

    try {
      const result = await render(
        '<!-- @include: ./a.md -->\n\nintro text\n\n@include: ./b.md',
        dir,
        true,
      )

      expect(result).toContain('## A')
      expect(result).toContain('alpha content')
      expect(result).toContain('intro text')
      expect(result).toContain('## B')
      expect(result).toContain('beta content')
      expect(result).not.toContain('@include')
      expect(result.indexOf('alpha content')).toBeLessThan(
        result.indexOf('intro text'),
      )
      expect(result.indexOf('intro text')).toBeLessThan(
        result.indexOf('beta content'),
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
