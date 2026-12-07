import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { remark } from 'remark'
import { describe, expect, it, vi } from 'vitest'

import { remarkImportCode } from '../src/node/remark-plugins/remarkImportCode.js'
import { logger } from '../src/node/utils/logger.js'

const createFixture = (): { dir: string } => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-plugin-llms-'))

  writeFileSync(path.join(dir, 'a.ts'), 'export const a = 1\n')
  writeFileSync(path.join(dir, 'b.ts'), 'export const b = 2\n')

  return { dir }
}

const render = (source: string, cwd: string): Promise<string> =>
  remark().use(remarkImportCode(cwd, {})).process(source).then(String)

describe('@vuepress/plugin-llms > remarkImportCode > multiple directives', () => {
  it('should convert every directive of the same paragraph into a code block', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('@[code](./a.ts)\n@[code](./b.ts)', dir)
      const tree = remark().parse(result)
      const codeBlocks = tree.children.filter((node) => node.type === 'code')

      expect(result).toContain('export const a = 1')
      expect(result).toContain('export const b = 2')
      expect(result).not.toContain('@[code]')
      expect(codeBlocks).toHaveLength(2)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should keep the content surrounding the directives', async () => {
    const { dir } = createFixture()

    try {
      const result = await render(
        'Intro\n\n@[code](./a.ts)\n@[code](./b.ts)\n\nOutro',
        dir,
      )

      expect(result).toContain('Intro')
      expect(result).toContain('Outro')
      expect(result).toContain('export const a = 1')
      expect(result).toContain('export const b = 2')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should report a missing import file as a code block', async () => {
    const { dir } = createFixture()
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => {})

    try {
      const result = await render('@[code](./missing.ts)', dir)

      expect(result).toContain('File Not Found')
      expect(remark().parse(result).children[0]?.type).toBe('code')
    } finally {
      errorSpy.mockRestore()
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('@vuepress/plugin-llms > remarkImportCode > invalid import paths', () => {
  it('should keep an empty import path as literal text', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('@[code]()', dir)

      // The directive stays literal: it is not turned into a code block.
      expect(result).not.toContain('File Not Found')
      expect(remark().parse(result).children[0]?.type).toBe('paragraph')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should report a directory import path as a code block', async () => {
    const { dir } = createFixture()
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => {})

    mkdirSync(path.join(dir, 'chapter'))

    try {
      const result = await render('@[code](./chapter)', dir)

      expect(result).toContain('File Not Found')
      expect(remark().parse(result).children[0]?.type).toBe('code')
    } finally {
      errorSpy.mockRestore()
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('@vuepress/plugin-llms > remarkImportCode > text around directives', () => {
  it('should not serialize the line break after a directive as an entity', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('@[code](./a.ts)\nexplanation', dir)

      expect(result).not.toContain('&#x')
      expect(result).toContain('explanation')
      expect(result).toContain('export const a = 1')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should not serialize the space after a directive as an entity', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('@[code](./a.ts) explanation', dir)

      expect(result).not.toContain('&#x')
      expect(result).toContain('explanation')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should keep a directive in the middle of a line as a link', async () => {
    const { dir } = createFixture()

    try {
      const result = await render('Intro text @[code](./a.ts) middle', dir)

      expect(result).not.toContain(String.raw`@\[code`)
      expect(result).toContain('[code](./a.ts)')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('should keep a link that follows an email-like token', async () => {
    const { dir } = createFixture()

    try {
      const result = await render(
        'contact foo@[code docs](https://example.com)',
        dir,
      )

      expect(result).not.toContain(String.raw`@\[code docs`)
      expect(result).toContain('[code docs](https://example.com)')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
