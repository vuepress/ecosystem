import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import {
  addCreateDate,
  getDateString,
} from '../../src/node/helper/addCreateDate.js'
import type { AutoFrontmatterContext } from '../../src/node/types.js'

const GIT_TIMESTAMP = 1_700_000_000
const GIT_DATE = new Date(GIT_TIMESTAMP * 1000)
const EARLIER_TIMESTAMP = 1_600_000_000
const EARLIER_DATE = new Date(EARLIER_TIMESTAMP * 1000)

const hasGit = (): boolean => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })

    return true
  } catch {
    return false
  }
}

const git = (cwd: string, args: string[], timestamp = GIT_TIMESTAMP): void => {
  execFileSync('git', args, {
    cwd,
    stdio: 'ignore',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
      GIT_AUTHOR_DATE: `${timestamp} +0000`,
      GIT_COMMITTER_DATE: `${timestamp} +0000`,
    },
  })
}

const getCreateDate = async (
  dir: string,
  filename: string,
): Promise<unknown> => {
  const data: Record<string, unknown> = {}

  await addCreateDate(data, {
    filepath: path.join(dir, filename),
    relativePath: filename,
    content: '',
  } satisfies AutoFrontmatterContext)

  return data.date
}

/**
 * Create an empty temporary git repository, run `run` with its path, and remove
 * the repository afterwards.
 *
 * @param run - Test body that receives the repository path / 接收仓库路径的测试主体
 * @returns A promise that resolves after the repository is removed / 仓库删除后兑现的
 *   Promise
 */
const withEmptyRepository = async (
  run: (dir: string) => Promise<void> | void,
): Promise<void> => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auto-frontmatter-git-'))

  try {
    git(dir, ['init', '-q'])
    await run(dir)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
    vi.restoreAllMocks()
  }
}

/**
 * Create a temporary repository with one commit, run `run` with its path, and
 * remove the repository afterwards.
 *
 * @param filenames - File names to create and commit / 要创建并提交的文件名
 * @param run - Test body that receives the repository path / 接收仓库路径的测试主体
 * @returns A promise that resolves after the repository is removed / 仓库删除后兑现的
 *   Promise
 */
const withRepository = async (
  filenames: string[],
  run: (dir: string) => Promise<void> | void,
): Promise<void> =>
  withEmptyRepository(async (dir) => {
    for (const filename of filenames)
      fs.writeFileSync(path.join(dir, filename), '# Content')
    git(dir, ['add', '-A'])
    git(dir, ['commit', '-qm', 'init'])

    await run(dir)
  })

describe.skipIf(!hasGit())('addCreateDate with a real git repository', () => {
  it('should read the creation date of a file name that looks like pathspec magic', async () => {
    await withRepository([':(exclude)magic.md', 'plain.md'], async (dir) => {
      // Without `--literal-pathspecs` git rejects this name, and the plugin
      // falls back to the file system date, which is the current date.
      await expect(getCreateDate(dir, ':(exclude)magic.md')).resolves.toBe(
        getDateString(GIT_DATE),
      )
    })
  })

  it('should read the creation date of a file name with a line break', async () => {
    await withRepository(['line\nbreak.md'], async (dir) => {
      await expect(getCreateDate(dir, 'line\nbreak.md')).resolves.toBe(
        getDateString(GIT_DATE),
      )
    })
  })

  it('should read the creation date when the process cwd is outside the repository', async () => {
    await withRepository(['outside.md'], async (dir) => {
      // `git` must be run in the directory of the file, not in `process.cwd()`,
      // otherwise it cannot discover the repository of the source directory.
      vi.spyOn(process, 'cwd').mockReturnValue(os.tmpdir())

      await expect(getCreateDate(dir, 'outside.md')).resolves.toBe(
        getDateString(GIT_DATE),
      )
    })
  })

  it('should fall back to the file date for a file that is not committed', async () => {
    await withRepository(['tracked.md'], async (dir) => {
      const untracked = 'untracked.md'

      fs.writeFileSync(path.join(dir, untracked), '# Content')

      await expect(getCreateDate(dir, untracked)).resolves.toBe(
        getDateString(
          new Date(fs.statSync(path.join(dir, untracked)).birthtime),
        ),
      )
    })
  })

  it('should use the earliest add commit when a file was added again', async () => {
    await withEmptyRepository(async (dir) => {
      const filename = 'readded.md'
      const filepath = path.join(dir, filename)

      fs.writeFileSync(filepath, '# First')
      git(dir, ['add', '-A'])
      git(dir, ['commit', '-qm', 'add'], EARLIER_TIMESTAMP)

      fs.rmSync(filepath)
      git(dir, ['add', '-A'])
      git(dir, ['commit', '-qm', 'remove'])

      fs.writeFileSync(filepath, '# Second')
      git(dir, ['add', '-A'])
      git(dir, ['commit', '-qm', 're-add'])

      // `git log` prints the newest add commit first, so both timestamps are
      // available and the creation date is the earlier one.
      await expect(getCreateDate(dir, filename)).resolves.toBe(
        getDateString(EARLIER_DATE),
      )
    })
  })
})
