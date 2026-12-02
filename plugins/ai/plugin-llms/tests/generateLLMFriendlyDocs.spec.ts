import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { generateLLMFriendlyDocs } from '../src/node/generateLLMFriendlyDocs.js'
import type { LLMPage } from '../src/node/types.js'
import { logger } from '../src/node/utils/logger.js'
import { createLLMState, mockLoggerLoad } from './helpers.js'

const createTempDir = (): string =>
  mkdtempSync(path.join(tmpdir(), 'vuepress-llms-'))

const createPage = (htmlFilePathRelative: string): LLMPage =>
  ({
    htmlFilePathRelative,
    markdown: '# Guide\n\nContent',
    frontmatter: {},
    data: { autoDesc: false },
  }) as unknown as LLMPage

describe(generateLLMFriendlyDocs, () => {
  it('should complete every loader after writing the pages', async () => {
    const destDir = createTempDir()
    const state = createLLMState({ destDir })

    try {
      const loaders = mockLoggerLoad()
      const globalSucceed = vi.spyOn(logger, 'succeed')

      await generateLLMFriendlyDocs([createPage('guide/index.html')], state)

      const content = readFileSync(
        path.join(destDir, 'guide', 'index.md'),
        'utf-8',
      )

      expect(content).toContain('url: /guide/index.md')
      expect(content).toContain('# Guide')

      expect(loaders).toHaveLength(2)
      expect(loaders[0].succeed).toHaveBeenCalledTimes(1)
      expect(loaders[0].fail).not.toHaveBeenCalled()
      expect(loaders[1].succeed).toHaveBeenCalledTimes(1)
      expect(loaders[1].fail).not.toHaveBeenCalled()
      expect(globalSucceed).not.toHaveBeenCalled()
    } finally {
      vi.restoreAllMocks()
      rmSync(destDir, { recursive: true, force: true })
    }
  })

  it('should fail the page loader and the progress loader on write errors', async () => {
    const destDir = createTempDir()
    const state = createLLMState({ destDir })

    try {
      const loaders = mockLoggerLoad()

      // A file at the page directory path makes the directory uncreatable.
      writeFileSync(path.join(destDir, 'bad'), '')

      await generateLLMFriendlyDocs(
        [createPage('bad/index.html'), createPage('good/index.html')],
        state,
      )

      expect(
        readFileSync(path.join(destDir, 'good', 'index.md'), 'utf-8'),
      ).toContain('# Guide')

      expect(loaders).toHaveLength(3)
      expect(loaders[0].fail).toHaveBeenCalledTimes(1)
      expect(loaders[0].succeed).not.toHaveBeenCalled()
      expect(loaders[1].fail).toHaveBeenCalledTimes(1)
      expect(loaders[1].succeed).not.toHaveBeenCalled()
      expect(loaders[2].succeed).toHaveBeenCalledTimes(1)
      expect(loaders[2].fail).not.toHaveBeenCalled()
    } finally {
      vi.restoreAllMocks()
      rmSync(destDir, { recursive: true, force: true })
    }
  })
})
