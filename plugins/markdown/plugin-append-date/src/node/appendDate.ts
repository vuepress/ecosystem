import type { GitPluginPageData } from '@vuepress/plugin-git'
import type { Page } from 'vuepress/core'
import { colors, fs } from 'vuepress/utils'

import {
  getDateString,
  getFullDateString,
  getTimeString,
} from './formatDate.js'
import { logger } from './logger.js'
import { normalizeAppendDateOptions } from './normalizeOptions.js'
import type { AppendDatePluginOptions } from './options.js'

const TIME_ONLY_REGEXP = /^\d{1,2}:\d{2}(?::\d{2})?$/u
const SECONDS_PER_DAY = 86_400

// YAML parses an unquoted time such as `12:34:56` as a sexagesimal number of
// seconds, so both the string form and the numeric form need detection
const isTimeOnlyValue = (value: unknown): boolean =>
  (typeof value === 'string' && TIME_ONLY_REGEXP.test(value)) ||
  (typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < SECONDS_PER_DAY)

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
  options: AppendDatePluginOptions,
  { data, filePath, frontmatter }: Page<GitPluginPageData>,
): Promise<void> => {
  if (!filePath) return

  const { key, format } = normalizeAppendDateOptions(options)

  const existingValue = frontmatter[key]

  if (existingValue) {
    if (key === 'date' && isTimeOnlyValue(existingValue)) {
      logger.warn(
        `The ${colors.magenta('date')} frontmatter in ${filePath} is a time-only value, which cannot be used as the page date. Replace it with a full date.`,
      )
    }

    return
  }

  const { createdTime } = data.git

  if (!createdTime) return

  const date = new Date(createdTime)

  const text =
    format === 'time'
      ? getTimeString(date)
      : format === 'full'
        ? getFullDateString(date)
        : getDateString(date)

  // YAML parses an unquoted time such as `12:34:56` as a sexagesimal number,
  // so time-only values are quoted to stay strings on the next build
  const frontmatterText = format === 'time' ? JSON.stringify(text) : text

  // Keep the in-memory value consistent with the written value: a time-only
  // string stays a string, while date values are parsed back as Date
  frontmatter[key] = format === 'time' ? text : date

  const markdownContent = await fs.readFile(filePath, 'utf-8')

  // Match the opening frontmatter delimiter only when a closing `---` delimiter
  // line exists, tolerating a BOM, CRLF, and trailing horizontal whitespace
  const frontmatterMatch =
    /^(?<bom>\uFEFF)?---(?<eol>\r?\n)(?=(?:[^\r\n]*\r?\n)*?---[ \t]*(?:\r?\n|$))/u.exec(
      markdownContent,
    )

  if (frontmatterMatch) {
    const { bom = '', eol = '\n' } = frontmatterMatch.groups ?? {}

    // Insert the date as the first frontmatter line, keeping the BOM, the
    // file's own EOL style and the rest of the document untouched
    await fs.writeFile(
      filePath,
      `${bom}---${eol}${key}: ${frontmatterText}${eol}${markdownContent.slice(frontmatterMatch[0].length)}`,
      'utf-8',
    )

    return
  }

  // Move a leading BOM in front of the new frontmatter block
  const bom = markdownContent.startsWith('\uFEFF') ? '\uFEFF' : ''
  const content = bom ? markdownContent.slice(1) : markdownContent

  // Use the EOL of the file's first line, defaulting to LF when it has none
  const eol = /\r\n|\n/u.exec(content)?.[0] ?? '\n'

  await fs.writeFile(
    filePath,
    `${bom}---${eol}${key}: ${frontmatterText}${eol}---${eol}${eol}${content}`,
    'utf-8',
  )
}
