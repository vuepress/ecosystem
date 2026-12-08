import { readFileSync } from 'node:fs'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { prepareNoticeOptions } from '../../src/node/prepareNoticeOptions.js'
import type { NoticeAttrOptions } from '../../src/shared/index.js'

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
})
