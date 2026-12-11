import { execFile } from 'node:child_process'
import fs from 'node:fs'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import type { AutoFrontmatterContext, AutoFrontmatterData } from '../types.js'

/*
 * `execFile` returns a `ChildProcess`, but `promisify` resolves through its
 * custom promisified form, which rejects on a failure and resolves with
 * `{ stdout, stderr }`.
 */
// oxlint-disable-next-line typescript/strict-void-return
const execFileAsync = promisify(execFile)

/*
 * `git log` is spawned once per file, and the files are handled with a
 * concurrency of 64, so without a limit the build can run dozens of git
 * processes at the same time. Under that contention a git process is more
 * likely to hit the timeout of `getGitCreateDate`, which silently falls back to
 * the file system date and writes it into the source file, so the number of
 * concurrent git processes is bounded like in `@vuepress/plugin-git`.
 */
const GIT_CONCURRENCY = Math.max(1, Math.min(availableParallelism(), 8))

let availableGitSlots = GIT_CONCURRENCY
const pendingGitProcesses: (() => void)[] = []

const releaseGitSlot = (): void => {
  // The slot is handed over to the next waiting task instead of being released
  // first, so a new task cannot take it before the waiting one resumes and push
  // the number of processes over the limit.
  const next = pendingGitProcesses.shift()

  if (next) {
    next()
    return
  }

  availableGitSlots += 1
}

const runGitProcess = async <T>(task: () => Promise<T>): Promise<T> => {
  if (availableGitSlots > 0) {
    availableGitSlots -= 1
  } else {
    await new Promise<void>((resolve) => {
      pendingGitProcesses.push(resolve)
    })
  }

  try {
    return await task()
  } finally {
    releaseGitSlot()
  }
}

const padZero = (num: number, length = 2): string =>
  num.toString().padStart(length, '0')

const getFullYear = (date: Date): string => padZero(date.getFullYear(), 4)

const getMonth = (date: Date): string => padZero(date.getMonth() + 1)

const getDate = (date: Date): string => padZero(date.getDate())

const getHours = (date: Date): string => padZero(date.getHours())

const getMinutes = (date: Date): string => padZero(date.getMinutes())

const getSeconds = (date: Date): string => padZero(date.getSeconds())

/**
 * Get date string in YYYY-MM-DD format
 *
 * 获取 YYYY-MM-DD 格式的日期字符串
 *
 * @param date - Date object / 日期对象
 * @returns Date string in YYYY-MM-DD format / YYYY-MM-DD 格式的日期字符串
 */
export const getDateString = (date: Date): string =>
  `${getFullYear(date)}-${getMonth(date)}-${getDate(date)}`

/**
 * Get time string in HH:mm:ss format
 *
 * 获取 HH:mm:ss 格式的时间字符串
 *
 * @param date - Date object / 日期对象
 * @returns Time string in HH:mm:ss format / HH:mm:ss 格式的时间字符串
 */
const getTimeString = (date: Date): string =>
  `${getHours(date)}:${getMinutes(date)}:${getSeconds(date)}`

/**
 * Get full date string in YYYY-MM-DD HH:mm:ss format
 *
 * 获取 YYYY-MM-DD HH:mm:ss 格式的完整日期时间字符串
 *
 * @param date - Date object / 日期对象
 * @returns Full date string in YYYY-MM-DD HH:mm:ss format / YYYY-MM-DD HH:mm:ss
 *   格式的完整日期时间字符串
 */
const getFullDateString = (date: Date): string =>
  `${getDateString(date)} ${getTimeString(date)}`

/**
 * Parse the `%at` output of `git log` into the valid commit timestamps it
 * contains.
 *
 * 将 `git log` 的 `%at` 输出解析为其中有效的提交时间戳。
 *
 * @param output - Standard output of `git log --format=%at` / `git log
 *   --format=%at` 的标准输出
 * @returns Valid timestamps in seconds, in output order / 以秒为单位的有效时间戳，按输出顺序
 */
const parseGitTimestamps = (output: string): number[] =>
  output
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => /^\d+$/u.test(line))
    .map(Number)
    .filter((seconds) => Number.isSafeInteger(seconds) && seconds > 0)

const getGitCreateDate = async (
  filepath: string,
): Promise<Date | undefined> => {
  try {
    /*
     * `git` discovers the repository from its working directory, so the
     * directory of the file is used instead of `process.cwd()`. The plugin also
     * runs when VuePress is started from outside the repository of the source
     * directory, for example from a parent directory or from a docs folder that
     * belongs to another repository, and `process.cwd()` makes git fail there.
     */
    const cwd = path.dirname(filepath)

    // The path is derived from a file in the source directory, so any
    // contributor controls it through the name of a Markdown file submitted in
    // a pull request. It must never reach a shell, and it must not be able to
    // change how git interprets it:
    //
    // - the arguments are passed as an array, so no shell expands the name;
    // - `--` stops a name that starts with `-` from being read as an option;
    // - `--literal-pathspecs` stops a name such as `:(exclude)*` from being
    //   read as pathspec magic;
    // - only positive integer timestamps are accepted afterwards, so whatever
    //   git prints cannot end up in the generated frontmatter;
    // - `execFile` always pipes stderr to collect it, and the rejection that
    //   carries it is swallowed below, so a git failure cannot leak the
    //   environment into the build log.
    //
    // The call is asynchronous on purpose: the caller runs inside a concurrency
    // pool, so a blocking `execFileSync` would stall the event loop instead of
    // letting the git processes of the other files run in parallel.
    //
    // `runGitProcess` caps how many of those processes run at once, so that the
    // concurrency of the pool cannot make git builds time out.
    const { stdout } = await runGitProcess(() =>
      execFileAsync(
        'git',
        [
          '--no-pager',
          '--literal-pathspecs',
          'log',
          '--follow',
          '--diff-filter=A',
          '--format=%at',
          '--',
          path.relative(cwd, filepath),
        ],
        {
          cwd,
          encoding: 'utf-8',
          timeout: 5000,
        },
      ),
    )
    // `git log` prints one timestamp per add commit, newest first, so a path
    // that was removed and added again yields several lines and the creation
    // date is the earliest one. Blank lines are dropped, and any line that is
    // not a positive integer number of seconds is ignored, because it must
    // never end up in the generated frontmatter.
    const timestamps = parseGitTimestamps(stdout)

    // An untracked file yields empty output, and `Number('')` is `0`, which
    // would silently turn into 1970-01-01, so no valid timestamp means no git
    // creation date at all.
    if (timestamps.length === 0) return undefined

    const date = new Date(Math.min(...timestamps) * 1000)

    return Number.isNaN(date.getTime()) ? undefined : date
  } catch {
    return undefined
  }
}

const getFileCreateDate = (filepath: string): Date => {
  const stats = fs.statSync(filepath)
  return stats.birthtime.getFullYear() === 1970 ? stats.atime : stats.birthtime
}

/**
 * Options of `addCreateDate`
 *
 * `addCreateDate` 的选项
 */
export interface AddCreateDateOptions {
  /**
   * Frontmatter key to use when add date
   *
   * 添加时间时使用的 frontmatter 键名
   *
   * @default 'date'
   */
  key?: string

  /**
   * Format of the date value when add date
   *
   * 添加时间时使用的日期格式
   *
   * @default 'date'
   */
  format?: 'date' | 'full' | 'time'
}

/**
 * Add create date to frontmatter
 *
 * The creation date is read from `git` asynchronously, and falls back to the
 * file system stats when git has no record of the file.
 *
 * 添加创建日期到 frontmatter
 *
 * 创建日期通过异步方式从 `git` 记录中读取，当 git 中没有该文件的记录时回退到文件系统状态。
 *
 * @example
 *   ;({
 *     async handle(data, context) {
 *       await addCreateDate(data, context)
 *       // => data.date = '2022-01-01'
 *       return data
 *     },
 *   })
 *
 *   ;({
 *     async handle(data, context) {
 *       await addCreateDate(data, context, { format: 'full' })
 *       // => data.date = '2022-01-01 00:00:00'
 *       return data
 *     },
 *   })
 *
 * @param data - Frontmatter data / Frontmatter 数据
 * @param context - Auto frontmatter context / 自动 frontmatter 上下文
 * @param options - Options for adding create date / 添加创建日期的选项
 * @param options.key - Frontmatter key to use when add date / 添加时间时使用的
 *   frontmatter 键名
 * @param options.format - Format of the date value when add date / 添加时间时使用的日期格式
 * @returns A promise that resolves once the date has been added, or immediately
 *   when the key already holds a value / 添加日期完成后兑现的 Promise，键已有值时立即兑现
 */
export const addCreateDate = async (
  data: AutoFrontmatterData,
  context: AutoFrontmatterContext,
  options: AddCreateDateOptions = {},
): Promise<void> => {
  const { key = 'date', format = 'date' } = options
  if (data[key]) return

  const date =
    (await getGitCreateDate(context.filepath)) ??
    getFileCreateDate(context.filepath)
  data[key] =
    format === 'time'
      ? getTimeString(date)
      : format === 'full'
        ? getFullDateString(date)
        : getDateString(date)
}
