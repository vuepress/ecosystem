import fs from 'node:fs/promises'

import type { FSWatcher } from 'chokidar'
import { watch } from 'chokidar'
import type { App } from 'vuepress'
import { path } from 'vuepress/utils'

import type { NoticeOptions } from '../shared/index.js'
import { getNoticeOptions } from './getNoticeOptions.js'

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

// [filepath]: rendered content
const noticeCache = new Map<string, string>()

const resolveNoticeItem = async (
  app: App,
  notice: NoticeOptions,
): Promise<NoticeOptions> => {
  let { contentType = 'html', contentFile, content = '', ...item } = notice

  if (contentFile) {
    contentFile = path.resolve(contentFile)

    let rendered = noticeCache.get(contentFile)

    if (rendered === undefined) {
      const fileContent = await readFile(contentFile)

      rendered = contentFile.endsWith('.md')
        ? app.markdown.render(fileContent, {
            filePath: contentFile,
          })
        : fileContent

      noticeCache.set(contentFile, rendered)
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
  const noticeAttrOptions = getNoticeOptions(
    await Promise.all(options.map((item) => resolveNoticeItem(app, item))),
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
): FSWatcher => {
  const filepaths = options
    .map(({ contentFile }) => contentFile)
    .filter(Boolean) as string[]

  const watcher = watch(filepaths, {
    ignoreInitial: true,
  })

  const onChange = async (file: string): Promise<void> => {
    const filepath = path.resolve(file)
    const fileContent = await readFile(filepath)

    noticeCache.set(
      filepath,
      filepath.endsWith('.md')
        ? app.markdown.render(fileContent, {
            filePath: filepath,
          })
        : fileContent,
    )

    await prepareNoticeOptions(app, options)
  }

  watcher.on('change', (filepath: string) => {
    void onChange(filepath)
  })

  return watcher
}
