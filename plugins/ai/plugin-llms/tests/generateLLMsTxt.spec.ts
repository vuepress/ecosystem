import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { generateLLMsTxt } from '../src/node/generateLLMsTxt.js'
import { logger } from '../src/node/utils/logger.js'
import { createLLMState, mockLoggerLoad } from './helpers.js'

const createTempDir = (): string =>
  mkdtempSync(path.join(tmpdir(), 'vuepress-llms-'))

const templateOptions = {
  llmsTxtTemplate: '{title}',
  llmsTxtTemplateGetter: {},
}

describe(generateLLMsTxt, () => {
  it('should create the locale directory before writing the file', async () => {
    const destDir = createTempDir()
    const state = createLLMState({
      destDir,
      allLocales: true,
      currentLocale: '/zh/',
    })

    try {
      const loaders = mockLoggerLoad()
      const globalSucceed = vi.spyOn(logger, 'succeed')

      await generateLLMsTxt([], state, templateOptions)

      expect(readFileSync(path.join(destDir, 'zh', 'llms.txt'), 'utf-8')).toBe(
        'Docs',
      )
      expect(loaders).toHaveLength(1)
      expect(loaders[0].succeed).toHaveBeenCalledTimes(1)
      expect(loaders[0].fail).not.toHaveBeenCalled()
      expect(globalSucceed).not.toHaveBeenCalled()
    } finally {
      vi.restoreAllMocks()
      rmSync(destDir, { recursive: true, force: true })
    }
  })

  it('should fail the loader when the file cannot be written', async () => {
    const destDir = createTempDir()
    const state = createLLMState({
      destDir,
      allLocales: true,
      currentLocale: '/zh/',
    })

    try {
      const loaders = mockLoggerLoad()

      // A file at the locale directory path makes the directory uncreatable.
      writeFileSync(path.join(destDir, 'zh'), '')

      await expect(generateLLMsTxt([], state, templateOptions)).rejects.toThrow(
        /E(?:EXIST|NOTDIR)/u,
      )

      expect(loaders[0].fail).toHaveBeenCalledTimes(1)
      expect(loaders[0].succeed).not.toHaveBeenCalled()
    } finally {
      vi.restoreAllMocks()
      rmSync(destDir, { recursive: true, force: true })
    }
  })
})
