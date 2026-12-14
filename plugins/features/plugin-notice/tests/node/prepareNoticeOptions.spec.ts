import { readFileSync, rmSync, writeFileSync } from 'node:fs'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import {
  prepareNoticeOptions,
  watchNoticeOptions,
} from '../../src/node/prepareNoticeOptions.js'
import type { NoticeAttrOptions } from '../../src/shared/index.js'

/*
 * Watching the real file system would make the tests depend on the readiness
 * of the backend of chokidar, so the watcher is mocked and its events are
 * triggered by the tests.
 */
const { watchMock, watcherListeners } = vi.hoisted(() => {
  type WatcherListener = (filepath: string) => void

  const listeners = new Map<string, WatcherListener>()
  const close = vi.fn<() => Promise<void>>(() => Promise.resolve())
  const on = vi.fn<(event: string, listener: WatcherListener) => void>(
    (event, listener) => {
      listeners.set(event, listener)
    },
  )
  const watch = vi.fn<
    (
      filepaths: string[],
      options: { ignoreInitial?: boolean },
    ) => {
      close: typeof close
      on: typeof on
    }
  >(() => ({ close, on }))

  return { watchMock: watch, watcherListeners: listeners }
})

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('chokidar', () => ({ watch: watchMock }))

// The generated module is `export const NOTICE_OPTIONS = JSON.parse("<json>")`.
const readNoticeOptions = (tempFilePath: string): NoticeAttrOptions[] => {
  const content = readFileSync(tempFilePath, 'utf-8')
  const raw =
    /JSON\.parse\((?<value>.*)\)/u.exec(content)?.groups?.value ?? '""'

  return JSON.parse(JSON.parse(raw) as string) as NoticeAttrOptions[]
}

const findNotice = (
  options: NoticeAttrOptions[],
  noticePath: string,
): NoticeAttrOptions | undefined =>
  options.find((item) => 'path' in item && item.path === noticePath)

describe(prepareNoticeOptions, () => {
  it('should keep the options of notices sharing a content file', async () => {
    const app = await createTestApp({
      files: { 'notice.md': '**Notice Content**' },
    })

    const contentFile = app.dir.source('notice.md')

    try {
      await prepareNoticeOptions(app, [
        {
          path: '/first/',
          title: 'First Title',
          contentFile,
          key: 'first',
          actions: [{ text: 'First Action' }],
        },
        {
          path: '/second/',
          title: 'Second Title',
          contentFile,
          key: 'second',
          showOnce: true,
        },
      ])

      const options = readNoticeOptions(
        app.dir.temp('internal/noticeOptions.js'),
      )

      expect(options).toHaveLength(2)

      expect(findNotice(options, '/first/')).toMatchObject({
        actions: [{ text: 'First Action' }],
        content: '<p><strong>Notice Content</strong></p>\n',
        noticeKey: 'first',
        title: 'First Title',
      })

      expect(findNotice(options, '/second/')).toMatchObject({
        content: '<p><strong>Notice Content</strong></p>\n',
        noticeKey: 'second',
        showOnce: true,
        title: 'Second Title',
      })
    } finally {
      app.cleanup()
    }
  })

  it('should not reuse the options of a previous call that read the same file', async () => {
    const app = await createTestApp({
      files: { 'notice.md': 'Notice Content' },
    })

    const contentFile = app.dir.source('notice.md')

    try {
      await prepareNoticeOptions(app, [
        { path: '/first/', title: 'First Title', contentFile, key: 'first' },
      ])
      await prepareNoticeOptions(app, [
        {
          path: '/second/',
          title: 'Second Title',
          contentFile,
          key: 'second',
        },
      ])

      const options = readNoticeOptions(
        app.dir.temp('internal/noticeOptions.js'),
      )

      expect(options).toHaveLength(1)
      expect(options[0]).toMatchObject({
        content: '<p>Notice Content</p>\n',
        noticeKey: 'second',
        path: '/second/',
        title: 'Second Title',
      })
    } finally {
      app.cleanup()
    }
  })

  it('should read a relative content file from the source directory', async () => {
    const app = await createTestApp({
      files: { 'notice.md': 'Notice Content' },
    })

    try {
      // The working directory of the test is the root of the monorepo, which
      // is not the source directory of the app.
      expect(process.cwd()).not.toBe(app.dir.source())

      await prepareNoticeOptions(app, [
        { path: '/', title: 'Title', contentFile: 'notice.md' },
      ])

      expect(
        findNotice(
          readNoticeOptions(app.dir.temp('internal/noticeOptions.js')),
          '/',
        ),
      ).toMatchObject({ content: '<p>Notice Content</p>\n' })
    } finally {
      app.cleanup()
    }
  })

  it('should not reuse the content rendered by another app', async () => {
    const first = await createTestApp({
      files: { 'notice.md': 'First Content' },
    })
    const second = await createTestApp()
    const contentFile = first.dir.source('notice.md')

    try {
      // Both apps read the same absolute file, as two apps of one process can
      // share a content file.
      await prepareNoticeOptions(first, [
        { path: '/', title: 'Title', contentFile },
      ])

      writeFileSync(contentFile, 'Second Content')

      await prepareNoticeOptions(second, [
        { path: '/', title: 'Title', contentFile },
      ])

      expect(
        findNotice(
          readNoticeOptions(second.dir.temp('internal/noticeOptions.js')),
          '/',
        ),
      ).toMatchObject({ content: '<p>Second Content</p>\n' })
    } finally {
      first.cleanup()
      second.cleanup()
    }
  })

  it('should reload, clear and load a notice when its content file changes', async () => {
    const app = await createTestApp({
      files: { 'notice.md': 'Notice Content' },
    })
    const options = [{ path: '/', title: 'Title', contentFile: 'notice.md' }]
    const contentFile = app.dir.source('notice.md')
    const tempFilePath = app.dir.temp('internal/noticeOptions.js')

    const readContent = (): string | undefined =>
      findNotice(readNoticeOptions(tempFilePath), '/')?.content

    watchMock.mockClear()
    watcherListeners.clear()

    await prepareNoticeOptions(app, options)

    const watcher = watchNoticeOptions(app, options)

    // A new content file has to be loaded and a removed one has to be cleared,
    // so all the three events have to be watched.
    expect([...watcherListeners.keys()].sort()).toStrictEqual([
      'add',
      'change',
      'unlink',
    ])

    try {
      writeFileSync(contentFile, 'Changed Content')
      watcherListeners.get('change')!(contentFile)
      await vi.waitFor(() => {
        expect(readContent()).toBe('<p>Changed Content</p>\n')
      })

      rmSync(contentFile)
      watcherListeners.get('unlink')!(contentFile)
      await vi.waitFor(() => {
        expect(readContent()).toBe('')
      })

      writeFileSync(contentFile, 'Added Content')
      watcherListeners.get('add')!(contentFile)
      await vi.waitFor(() => {
        expect(readContent()).toBe('<p>Added Content</p>\n')
      })
    } finally {
      watcher.close()
      app.cleanup()
    }
  })

  it('should watch the content files resolved from the source directory', async () => {
    const app = await createTestApp({
      files: { 'notice.md': 'Notice Content' },
    })

    watchMock.mockClear()

    try {
      watchNoticeOptions(app, [
        { path: '/', title: 'Title', contentFile: 'notice.md' },
      ]).close()

      expect(watchMock).toHaveBeenCalledWith([app.dir.source('notice.md')], {
        ignoreInitial: true,
      })
    } finally {
      app.cleanup()
    }
  })
})
