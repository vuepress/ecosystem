import type { execFile, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import {
  addCreateDate,
  getDateString,
} from '../../src/node/helper/addCreateDate.js'
import type { AddCreateDateOptions } from '../../src/node/helper/addCreateDate.js'
import type { AutoFrontmatterContext } from '../../src/node/types.js'

interface ExecFileOptions {
  cwd: string
  encoding: string
  timeout: number
}

interface ExecFileResult {
  stdout: string
  stderr: string
}

type ExecFileMock = (
  file: string,
  args: string[],
  options: ExecFileOptions,
) => Promise<ExecFileResult>

/*
 * `promisify(execFile)` resolves through the custom promisified form of
 * `execFile`, so the mock is registered as its own promisified form, the same
 * way Node does it.
 */
const execFileMock = vi.hoisted(() => {
  const mock = vi.fn<ExecFileMock>()

  ;(mock as unknown as Record<symbol, unknown>)[
    Symbol.for('nodejs.util.promisify.custom')
  ] = mock

  return mock
})
const execFileSyncMock = vi.hoisted(() => vi.fn<() => void>())

vi.mock(
  import('node:child_process'),
  () =>
    ({
      execFile: execFileMock,
      execFileSync: execFileSyncMock,
    }) as unknown as Partial<{
      execFile: typeof execFile
      execFileSync: typeof execFileSync
    }>,
)

const GIT_TIMESTAMP = 1_700_000_000
const GIT_DATE = new Date(GIT_TIMESTAMP * 1000)
const pad = (value: number): string => String(value).padStart(2, '0')

const EXPECTED_DATE = getDateString(GIT_DATE)
const EXPECTED_TIME = `${pad(GIT_DATE.getHours())}:${pad(GIT_DATE.getMinutes())}:${pad(GIT_DATE.getSeconds())}`

const FORMAT_CASES: [
  format: NonNullable<AddCreateDateOptions['format']>,
  expected: string,
  pattern: RegExp,
][] = [
  ['date', EXPECTED_DATE, /^\d{4}-\d{2}-\d{2}$/u],
  [
    'full',
    `${EXPECTED_DATE} ${EXPECTED_TIME}`,
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/u,
  ],
  ['time', EXPECTED_TIME, /^\d{2}:\d{2}:\d{2}$/u],
]

const GIT_INVALID_OUTPUTS: [name: string, output: string][] = [
  ['empty', ''],
  ['whitespace', '   \n'],
  ['non-numeric', 'not-a-timestamp\n'],
  ['partially numeric', '1700000000abc\n'],
  ['zero', '0\n'],
  ['negative', '-1700000000\n'],
  ['float', '1700000000.5\n'],
  ['blank lines only', '\n\n'],
  ['multiple invalid lines', 'not-a-timestamp\n\nstill-not-one\n'],
]

const GIT_MULTI_LINE_OUTPUTS: [name: string, output: string, earliest: Date][] =
  [
    // `git log` prints the newest commit first, so the creation commit is
    // usually the last line when a file is added more than once.
    ['two lines', '1720000000\n1700000000\n', new Date(1_700_000_000 * 1000)],
    [
      'three lines',
      '1720000000\n1710000000\n1700000000\n',
      new Date(1_700_000_000 * 1000),
    ],
    [
      'lines that are not sorted',
      '1700000000\n1720000000\n1710000000\n',
      new Date(1_700_000_000 * 1000),
    ],
    [
      'blank lines',
      '1720000000\n\n1700000000\n\n',
      new Date(1_700_000_000 * 1000),
    ],
    [
      'CRLF line endings',
      '1720000000\r\n1700000000\r\n',
      new Date(1_700_000_000 * 1000),
    ],
    [
      'an invalid trailing line',
      '1720000000\nnot-a-timestamp\n',
      new Date(1_720_000_000 * 1000),
    ],
  ]

const createContext = (filepath: string): AutoFrontmatterContext => ({
  filepath,
  relativePath: path.basename(filepath),
  content: '',
})

const fileSystemDate = (filepath: string): string => {
  const stats = fs.statSync(filepath)

  return getDateString(
    stats.birthtime.getFullYear() === 1970 ? stats.atime : stats.birthtime,
  )
}

const mockGitOutput = (output: string): void => {
  execFileMock.mockResolvedValue({ stdout: output, stderr: '' })
}

const mockGitFailure = (error: Error): void => {
  execFileMock.mockRejectedValue(error)
}

/**
 * Run a test against a real file in a temporary directory, and clean it up
 * afterwards. The mocked git call never touches the file itself.
 *
 * @param filename - File name to create in the temporary directory / 在临时目录中
 *   创建的文件名
 * @param run - Test body that receives the file path / 接收文件路径的测试主体
 */
const withTempFile = async (
  filename: string,
  run: (filepath: string, relativePath: string) => Promise<void> | void,
): Promise<void> => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-frontmatter-date-'))
  const filepath = path.join(dir, filename)

  fs.writeFileSync(filepath, '# Content')
  execFileMock.mockReset()
  execFileSyncMock.mockReset()

  try {
    await run(filepath, path.relative(process.cwd(), filepath))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

describe('addCreateDate git creation date', () => {
  it('should spawn git without blocking the caller', async () => {
    await withTempFile('async.md', async (filepath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      const data: Record<string, unknown> = {}
      const pending = addCreateDate(data, createContext(filepath))

      // The git process is spawned right away, but the caller is not blocked
      // while it runs, and nothing is read synchronously.
      expect(execFileMock).toHaveBeenCalledTimes(1)
      expect(execFileSyncMock).not.toHaveBeenCalled()
      expect(data.date).toBeUndefined()

      await pending

      expect(execFileSyncMock).not.toHaveBeenCalled()
      expect(data.date).toBe(EXPECTED_DATE)
    })
  })

  it('should pass the git arguments as an array and keep the path a single argument', async () => {
    const filename = 'note with space; $(id) `whoami`.md'

    await withTempFile(filename, async (filepath, relativePath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      const data: Record<string, unknown> = {}

      await addCreateDate(data, createContext(filepath))

      expect(execFileMock).toHaveBeenCalledTimes(1)
      expect(execFileSyncMock).not.toHaveBeenCalled()

      const [[command, args, options]] = execFileMock.mock.calls

      expect(command).toBe('git')
      expect(args).toStrictEqual([
        '--no-pager',
        '--literal-pathspecs',
        'log',
        '--follow',
        '--diff-filter=A',
        '--format=%at',
        '--',
        relativePath,
      ])
      expect(args.at(-1)).toBe(relativePath)
      expect(options).toStrictEqual({
        cwd: process.cwd(),
        encoding: 'utf-8',
        timeout: 5000,
      })
      expect(data.date).toBe(EXPECTED_DATE)
    })
  })

  it('should keep a path that starts with a dash after the `--` separator', async () => {
    const filename = '--force.md'

    await withTempFile(filename, async (filepath, relativePath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      await addCreateDate({}, createContext(filepath))

      const [[, args]] = execFileMock.mock.calls

      expect(args.at(-2)).toBe('--')
      expect(args.at(-1)).toBe(relativePath)
      expect(relativePath.endsWith(filename)).toBe(true)
    })
  })

  it('should keep a file name with a line break a single argument', async () => {
    const filename = 'line\nbreak.md'

    await withTempFile(filename, async (filepath, relativePath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      const data: Record<string, unknown> = {}

      await addCreateDate(data, createContext(filepath))

      const [[, args]] = execFileMock.mock.calls

      // A shell would split this name into two commands, an argument array
      // keeps it whole.
      expect(args).toHaveLength(8)
      expect(args.at(-1)).toBe(relativePath)
      expect(relativePath).toContain('\n')
      expect(data.date).toBe(EXPECTED_DATE)
    })
  })

  it('should disable pathspec magic so a file name cannot change what git reads', async () => {
    const filename = ':(exclude)*.md'

    await withTempFile(filename, async (filepath, relativePath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      const data: Record<string, unknown> = {}

      await addCreateDate(data, createContext(filepath))

      const [[, args]] = execFileMock.mock.calls

      expect(args.indexOf('--literal-pathspecs')).toBeGreaterThanOrEqual(0)
      expect(args.indexOf('--literal-pathspecs')).toBeLessThan(
        args.indexOf('log'),
      )
      expect(args.at(-1)).toBe(relativePath)
      expect(data.date).toBe(EXPECTED_DATE)
    })
  })

  it('should use the git timestamp as the creation date', async () => {
    await withTempFile('valid.md', async (filepath) => {
      mockGitOutput(`${GIT_TIMESTAMP}\n`)

      const data: Record<string, unknown> = {}

      await addCreateDate(data, createContext(filepath))

      expect(data.date).toBe(EXPECTED_DATE)
    })
  })

  it.each(GIT_MULTI_LINE_OUTPUTS)(
    'should use the earliest timestamp when git outputs %s',
    async (_name, output, earliest) => {
      await withTempFile('history.md', async (filepath) => {
        mockGitOutput(output)

        const data: Record<string, unknown> = {}

        await addCreateDate(data, createContext(filepath))

        expect(data.date).toBe(getDateString(earliest))
      })
    },
  )

  it.each(FORMAT_CASES)(
    'should format the creation date as %s',
    async (format, expected, pattern) => {
      await withTempFile('formatted.md', async (filepath) => {
        mockGitOutput(`${GIT_TIMESTAMP}\n`)

        const data: Record<string, unknown> = {}

        await addCreateDate(data, createContext(filepath), { format })

        expect(data.date).toBe(expected)
        expect(data.date).toMatch(pattern)
      })
    },
  )

  it.each(GIT_INVALID_OUTPUTS)(
    'should fall back to the file date when git outputs a %s value',
    async (_name, output) => {
      await withTempFile('invalid.md', async (filepath) => {
        mockGitOutput(output)

        const data: Record<string, unknown> = {}

        await addCreateDate(data, createContext(filepath))

        expect(data.date).not.toBe('1970-01-01')
        expect(data.date).toBe(fileSystemDate(filepath))
      })
    },
  )

  it('should fall back to the file date when git cannot run', async () => {
    await withTempFile('no-git.md', async (filepath) => {
      mockGitFailure(new Error('spawn git ENOENT'))

      const data: Record<string, unknown> = {}

      await addCreateDate(data, createContext(filepath))

      expect(data.date).not.toBe('1970-01-01')
      expect(data.date).toBe(fileSystemDate(filepath))
    })
  })
})
