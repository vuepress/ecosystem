import type { GitPluginPageData } from '@vuepress/plugin-git'
import type { Page } from 'vuepress/core'
import { fs } from 'vuepress/utils'

import {
  getDateString,
  getFullDateString,
  getTimeString,
} from './formatDate.js'
import type { AppendDatePluginOptions } from './options.js'

/**
 * Append date to page frontmatter
 *
 * 向页面 frontmatter 追加日期
 *
 * @param options - Plugin options / 插件选项
 * @param options.key - Frontmatter key to use / 使用的 frontmatter 键名
 * @param options.format - Date format to use / 使用的日期格式
 * @param page - Page object / 页面对象
 */
export const appendDateToPage = async (
  { key = 'date', format = 'date' }: AppendDatePluginOptions,
  { data, filePath, frontmatter }: Page<GitPluginPageData>,
): Promise<void> => {
  if (frontmatter[key] || !filePath) return

  const { createdTime } = data.git

  if (!createdTime) return

  const date = new Date(createdTime)

  const text =
    format === 'time'
      ? getTimeString(date)
      : format === 'full'
        ? getFullDateString(date)
        : getDateString(date)

  frontmatter[key] = new Date(createdTime)

  const markdownContent = await fs.readFile(filePath, 'utf-8')

  // Match the opening frontmatter delimiter, tolerating a BOM and CRLF
  const frontmatterMatch = /^(?<bom>\uFEFF)?---(?<eol>\r?\n)/u.exec(
    markdownContent,
  )

  if (frontmatterMatch) {
    const { bom = '', eol = '\n' } = frontmatterMatch.groups ?? {}

    // Insert the date as the first frontmatter line, keeping the BOM, the
    // file's own EOL style and the rest of the document untouched
    await fs.writeFile(
      filePath,
      `${bom}---${eol}${key}: ${text}${eol}${markdownContent.slice(frontmatterMatch[0].length)}`,
      'utf-8',
    )

    return
  }

  // Move a leading BOM in front of the new frontmatter block
  const bom = markdownContent.startsWith('\uFEFF') ? '\uFEFF' : ''
  const content = bom ? markdownContent.slice(1) : markdownContent

  await fs.writeFile(
    filePath,
    `${bom}---\n${key}: ${text}\n---\n\n${content}`,
    'utf-8',
  )
}
