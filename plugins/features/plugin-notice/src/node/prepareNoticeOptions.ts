import fs from 'node:fs/promises'

import { watch } from 'chokidar'
import type { App } from 'vuepress'
import { path } from 'vuepress/utils'

import type { NoticeOptions } from '../shared/index.js'
import { getNoticeOptions } from './getNoticeOptions.js'
import { logger } from './logger.js'

const HMR_CODE = `
if (import.meta.webpackHot) {
  import.meta.webpackHot.accept()
  if (__VUE_HMR_RUNTIME__.updateNoticeOptions) {
    __VUE_HMR_RUNTIME__.updateNoticeOptions(NOTICE_OPTIONS)
  }
}

if (import.meta.hot) {
  import.meta.hot.accept(({ NOTICE_OPTIONS }) => {
    __VUE_HMR_RUNTIME__.updateNoticeOptions(NOTICE_OPTIONS)
  })
}
`

const readFile = async (filepath: string): Promise<string> => {
  try {
    const content = await fs.readFile(filepath, 'utf-8')
    return content
  } catch {
    return ''
  }
}

// A relative `contentFile` is resolved from the source directory, which is
// what the watcher uses as well, so both read the same file. An absolute
// `contentFile` is returned unchanged by `path.resolve`.
const resolveContentFile = (app: App, contentFile: string): string =>
  path.resolve(app.dir.source(), contentFile)

const renderContent = (app: App, filepath: string, content: string): string =>
  filepath.endsWith('.md')
    ? app.markdown.render(content, { filePath: filepath })
    : content

const resolveNoticeItem = async (
  app: App,
  notice: NoticeOptions,
  // [filepath]: rendered content
  cache: Map<string, string>,
): Promise<NoticeOptions> => {
  let { contentType = 'html', contentFile, content = '', ...item } = notice

  if (contentFile) {
    contentFile = resolveContentFile(app, contentFile)

    let rendered = cache.get(contentFile)

    if (rendered === undefined) {
      rendered = renderContent(app, contentFile, await readFile(contentFile))
      cache.set(contentFile, rendered)
    }

    content = rendered
  } else if (contentType === 'markdown') {
    content = app.markdown.render(content, {
      filePath: contentFile,
    })
  }

  return { ...item, content }
}

export const prepareNoticeOptions = async (
  app: App,
  options: NoticeOptions[] = [],
): Promise<void> => {
  // The cache only deduplicates the content files rendered by this call, so
  // that notices sharing a content file are rendered once. It must not
  // outlive the call: an app that re-prepares after a content file was
  // edited, added or removed has to read it again, and an app must never
  // reuse the content cached by another app of the same process.
  const cache = new Map<string, string>()

  const noticeAttrOptions = getNoticeOptions(
    await Promise.all(
      options.map((item) => resolveNoticeItem(app, item, cache)),
    ),
  )

  let content = `\
export const NOTICE_OPTIONS = JSON.parse(${JSON.stringify(
    JSON.stringify(noticeAttrOptions),
  )})
`
  if (app.env.isDev) content += HMR_CODE

  await app.writeTemp('internal/noticeOptions.js', content)
}

export const watchNoticeOptions = (
  app: App,
  options: NoticeOptions[],
): { close: () => void } => {
  const filepaths = options.flatMap(({ contentFile }) =>
    contentFile ? [resolveContentFile(app, contentFile)] : [],
  )

  const watcher = watch(filepaths, {
    ignoreInitial: true,
  })

  // A new content file has to be loaded and a removed one has to be cleared,
  // so `add` and `unlink` are handled along with `change`. A single save may
  // be reported as a batch of events (an editor that rewrites a file through
  // a rename reports `unlink` then `add`), so the events are debounced into
  // one regeneration.
  let timer: ReturnType<typeof setTimeout> | undefined
  const regenerate = (): void => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      // oxlint-disable-next-line promise/prefer-await-to-callbacks -- the watcher callback is synchronous
      prepareNoticeOptions(app, options).catch((err: unknown) => {
        logger.error('Failed to regenerate the notice options:', err)
      })
    }, 50)
  }

  watcher.on('add', regenerate)
  watcher.on('change', regenerate)
  watcher.on('unlink', regenerate)

  // Drop the pending regeneration when VuePress closes the watchers, so a
  // closed app never writes the notice options again.
  return {
    close: (): void => {
      clearTimeout(timer)
      void watcher.close()
    },
  }
}
