import type { Stats } from 'node:fs'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { createTestApp } from '@vuepress/test-utils'
import type { TestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { fs } from 'vuepress/utils'

import { autoFrontmatterPlugin } from '../../src/node/autoFrontmatterPlugin.js'
import { addTitleByFilename } from '../../src/node/helper/index.js'
import type {
  AutoFrontmatterHandle,
  AutoFrontmatterPluginOptions,
} from '../../src/node/types.js'

interface WatchOptions {
  ignored: (filepath: string, stats?: Stats) => boolean
}

const { watchMock, watcherOnMock } = vi.hoisted(() => {
  const on =
    vi.fn<(event: string, listener: (filepath: string) => void) => void>()

  return {
    watcherOnMock: on,
    watchMock: vi.fn<
      (
        watchedPath: string,
        options: WatchOptions,
      ) => {
        on: typeof on
      }
    >(() => ({ on })),
  }
})

/**
 * The typed `import()` form of `vi.mock` would require a namespace import to
 * cast the partial watcher mock, which the lint rules forbid.
 */
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('chokidar', () => ({ watch: watchMock }))

const dirStats = {
  isDirectory: (): boolean => true,
  isFile: (): boolean => false,
} as unknown as Stats

const fileStats = {
  isDirectory: (): boolean => false,
  isFile: (): boolean => true,
} as unknown as Stats

const handle: AutoFrontmatterHandle = (data, context) => {
  addTitleByFilename(data, context)
  return data
}

const pagePatterns = ['**/*.md', '!.vuepress', '!**/*.snippet.md']

const startWatcher = async (
  options: AutoFrontmatterPluginOptions,
  appOptions: Parameters<typeof createTestApp>[0] = {},
): Promise<{
  app: TestApp
  ignored: (filepath: string, stats?: Stats) => boolean
  add: (filepath: string) => void
}> => {
  watchMock.mockClear()
  watcherOnMock.mockClear()

  const { files = {}, ...config } = appOptions

  const app = await createTestApp({
    pagePatterns,
    ...config,
    plugins: [autoFrontmatterPlugin(options)],
  })

  /*
   * The plugin generates the frontmatter of the existing files when the app is
   * initialized, so the files are written afterwards to make sure that only the
   * watcher can generate their frontmatter.
   */
  for (const [file, content] of Object.entries(files)) {
    const filepath = path.join(app.dir.source(), file)

    mkdirSync(path.dirname(filepath), { recursive: true })
    writeFileSync(filepath, content)
  }

  await app.pluginApi.hooks.onWatched.process(app, [], async () => {})

  const watchCall = watchMock.mock.calls.at(-1)
  const addCall = watcherOnMock.mock.calls.find(([event]) => event === 'add')

  if (!watchCall || !addCall)
    throw new Error('The auto frontmatter watcher was not registered')

  return { app, ignored: watchCall[1].ignored, add: addCall[1] }
}

const readSourceFile = (app: TestApp, file: string): Promise<string> =>
  fs.readFile(path.join(app.dir.source(), file), 'utf-8')

const flushTasks = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 100)
  })
}

describe('autoFrontmatterPlugin watcher', () => {
  it('should match the negative directory pattern against an absolute path', async () => {
    const { app, ignored } = await startWatcher({ filter: '**/*.md', handle })

    try {
      const sourceDir = app.dir.source()

      expect(ignored(path.join(sourceDir, '.vuepress'), dirStats)).toBe(true)
      expect(ignored(path.join(sourceDir, 'guide'), dirStats)).toBe(false)
    } finally {
      app.cleanup()
    }
  })

  it('should match the negative file pattern against a path with Windows separators', async () => {
    const { app, ignored } = await startWatcher({ filter: '**/*.md', handle })

    try {
      const sourceDir = app.dir.source()

      expect(ignored(String.raw`guide\alpha.snippet.md`, fileStats)).toBe(true)
      expect(
        ignored(path.join(sourceDir, 'guide', 'alpha.snippet.md'), fileStats),
      ).toBe(true)
      expect(ignored(String.raw`guide\alpha.md`, fileStats)).toBe(false)
    } finally {
      app.cleanup()
    }
  })

  it('should ignore a file outside of the source directory', async () => {
    const { app, ignored } = await startWatcher({ filter: '**/*.md', handle })

    try {
      const outsidePath = path.resolve(app.dir.source(), '..', 'outside.md')

      expect(ignored(outsidePath, fileStats)).toBe(true)
    } finally {
      app.cleanup()
    }
  })

  it('should match rules against the relative path when an absolute path is reported', async () => {
    const { app, add } = await startWatcher(
      [{ filter: ['**/*.md', '!guide/**'], handle }],
      { files: { 'guide/alpha.md': '# Alpha', 'beta.md': '# Beta' } },
    )

    try {
      add(path.join(app.dir.source(), 'guide', 'alpha.md'))
      add(path.join(app.dir.source(), 'beta.md'))

      await vi.waitFor(async () => {
        await expect(readSourceFile(app, 'beta.md')).resolves.toBe(
          '---\ntitle: beta\n---\n# Beta',
        )
      })

      // give a wrongly matched file the chance to be written as well
      await flushTasks()

      // excluded by the negative pattern, matched against the relative path
      await expect(readSourceFile(app, 'guide/alpha.md')).resolves.toBe(
        '# Alpha',
      )
    } finally {
      app.cleanup()
    }
  })

  it('should match rules against the relative path when a Windows path is reported', async () => {
    const { app, add } = await startWatcher(
      [{ filter: 'guide/*.md', handle }],
      { files: { 'guide/alpha.md': '# Alpha' } },
    )

    try {
      add(`${app.dir.source()}\\guide\\alpha.md`)

      await vi.waitFor(async () => {
        await expect(readSourceFile(app, 'guide/alpha.md')).resolves.toBe(
          '---\ntitle: alpha\n---\n# Alpha',
        )
      })
    } finally {
      app.cleanup()
    }
  })
})
