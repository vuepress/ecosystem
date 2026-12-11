import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { fs } from 'vuepress/utils'

import { generateAutoLocaleRedirectFiles } from '../../src/node/generate/generateAutoLocaleRedirectFiles.js'
import { logger } from '../../src/node/logger.js'
import type { RedirectBehaviorConfig } from '../../src/shared/index.js'

const behaviorConfig: RedirectBehaviorConfig = {
  config: {
    '/': ['en-US'],
    '/zh/': ['zh-CN'],
  },
  autoLocale: true,
  defaultBehavior: 'defaultLocale',
  defaultLocale: '/',
  localeFallback: true,
}

const locales = {
  '/': {
    lang: 'en-US',
  },
  '/zh/': {
    lang: 'zh-CN',
  },
}

const silenceLogger = (): void => {
  vi.spyOn(logger, 'load').mockReturnValue({
    succeed: () => undefined,
    fail: () => undefined,
  } as unknown as ReturnType<typeof logger.load>)
}

describe(generateAutoLocaleRedirectFiles, () => {
  it('should not generate redirect files for root paths that already have a page', async () => {
    const app = await createTestApp({
      files: {
        'README.md': '# Home',
        'guide/README.md': '# Guide',
        'zh/README.md': '# 首页',
        'zh/guide/README.md': '# 指南',
      },
      locales,
      prepare: true,
    })

    try {
      silenceLogger()
      await fs.ensureDir(app.dir.dest())

      expect(app.pages.map(({ path }) => path).sort()).toStrictEqual([
        '/',
        '/404.html',
        '/guide/',
        '/zh/',
        '/zh/guide/',
      ])

      await generateAutoLocaleRedirectFiles(app, behaviorConfig)

      await expect(fs.pathExists(app.dir.dest('index.html'))).resolves.toBe(
        false,
      )
      await expect(
        fs.pathExists(app.dir.dest('guide/index.html')),
      ).resolves.toBe(false)
    } finally {
      app.cleanup()
      vi.restoreAllMocks()
    }
  })

  it('should generate redirect files for root paths without a page', async () => {
    const app = await createTestApp({
      files: {
        'zh/README.md': '# 首页',
        'zh/guide/README.md': '# 指南',
      },
      locales,
      prepare: true,
    })

    try {
      silenceLogger()
      await fs.ensureDir(app.dir.dest())

      expect(app.pages.map(({ path }) => path).sort()).toStrictEqual([
        '/404.html',
        '/zh/',
        '/zh/guide/',
      ])

      await generateAutoLocaleRedirectFiles(app, behaviorConfig)

      const homeRedirect = await fs.readFile(app.dir.dest('index.html'), {
        encoding: 'utf-8',
      })
      const guideRedirect = await fs.readFile(
        app.dir.dest('guide/index.html'),
        { encoding: 'utf-8' },
      )

      expect(homeRedirect).toContain('<meta name="robots" content="noindex">')
      expect(homeRedirect).toContain('const availableLocales = ["/zh/"];')
      expect(guideRedirect).toContain('<meta name="robots" content="noindex">')
      expect(guideRedirect).toContain('const availableLocales = ["/zh/"];')
    } finally {
      app.cleanup()
      vi.restoreAllMocks()
    }
  })
})
