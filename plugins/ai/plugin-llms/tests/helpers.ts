import { vi } from 'vitest'
import type { Mock } from 'vitest'
import type { App } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { LLMState } from '../src/node/types.js'
import { logger } from '../src/node/utils/logger.js'

export interface CreateLLMStateOptions extends Partial<LLMState> {
  /** Directory that `app.dir.dest` resolves relative paths against */
  destDir?: string
  /** Locale data returned by `app.siteData.locales` */
  locales?: Record<string, { lang?: string }>
}

export const createLLMState = ({
  destDir = process.cwd(),
  locales = { '/': { lang: 'en-US' } },
  ...overrides
}: CreateLLMStateOptions = {}): LLMState => ({
  app: {
    dir: { dest: (file: string): string => path.join(destDir, file) },
    siteData: { locales },
  } as unknown as App,
  base: '/',
  linkExtension: '.md',
  currentLocale: '/',
  siteLocale: {
    lang: 'en-US',
    title: 'Docs',
    description: 'Documentation',
    head: [],
  },
  allLocales: false,
  ...overrides,
})

type LoggerLoader = ReturnType<typeof logger.load>

export interface MockLoader {
  succeed: Mock<LoggerLoader['succeed']>
  fail: Mock<LoggerLoader['fail']>
}

/**
 * Replace `logger.load` with a factory that records every created loader
 *
 * The returned loaders are ordered by creation, so the first one is the
 * progress loader of the generator and the following ones belong to pages.
 *
 * @returns The loaders created by the generators in their creation order /
 *   生成器按创建顺序创建的 loader
 */
export const mockLoggerLoad = (): MockLoader[] => {
  const loaders: MockLoader[] = []

  vi.spyOn(logger, 'load').mockImplementation(() => {
    const loader: MockLoader = {
      succeed: vi.fn<LoggerLoader['succeed']>(),
      fail: vi.fn<LoggerLoader['fail']>(),
    }

    loaders.push(loader)

    return loader
  })

  return loaders
}
