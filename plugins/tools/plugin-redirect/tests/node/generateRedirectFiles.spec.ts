import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { fs } from 'vuepress/utils'

import { generateRedirectFiles } from '../../src/node/generate/generateRedirectFiles.js'
import { logger } from '../../src/node/logger.js'

const silenceLogger = (): void => {
  vi.spyOn(logger, 'load').mockReturnValue({
    succeed: () => undefined,
    fail: () => undefined,
  } as unknown as ReturnType<typeof logger.load>)
}

describe(generateRedirectFiles, () => {
  it('generates the redirect file for a normal source', async () => {
    const app = await createTestApp()

    try {
      silenceLogger()
      await fs.ensureDir(app.dir.dest())
      await generateRedirectFiles(app, { '/old/index.html': '/new/index.html' })

      await expect(fs.pathExists(app.dir.dest('old/index.html'))).resolves.toBe(
        true,
      )
    } finally {
      app.cleanup()
      vi.restoreAllMocks()
    }
  })

  it('skips a source that resolves outside the destination directory', async () => {
    const app = await createTestApp()
    const outsideFile = app.dir.dest('../outside.html')
    const warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined)

    try {
      silenceLogger()
      await fs.ensureDir(app.dir.dest())

      await expect(
        generateRedirectFiles(app, {
          '../outside.html': '/inside.html',
          '/inside/index.html': '/inside-target/index.html',
        }),
      ).resolves.toBeUndefined()

      // the escaping entry is skipped instead of failing the build
      await expect(fs.pathExists(outsideFile)).resolves.toBe(false)
      // the remaining entries are still generated
      await expect(
        fs.pathExists(app.dir.dest('inside/index.html')),
      ).resolves.toBe(true)

      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toContain('../outside.html')
      expect(warn.mock.calls[0][0]).toContain('/inside.html')
    } finally {
      app.cleanup()
      vi.restoreAllMocks()
    }
  })

  it('skips a URL-style source that resolves outside the destination directory', async () => {
    const app = await createTestApp()
    const outsideFile = app.dir.dest('../outside.html')
    const warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined)

    try {
      silenceLogger()
      await fs.ensureDir(app.dir.dest())

      await expect(
        generateRedirectFiles(app, { '/../outside.html': '/inside.html' }),
      ).resolves.toBeUndefined()

      await expect(fs.pathExists(outsideFile)).resolves.toBe(false)

      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toContain('/../outside.html')
    } finally {
      app.cleanup()
      vi.restoreAllMocks()
    }
  })
})
