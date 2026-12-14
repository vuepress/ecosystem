import type { spawn } from 'node:child_process'
import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { getCommits } from '../../src/node/utils/getCommits.js'
import { GIT_COMMAND_CONCURRENCY } from '../../src/node/utils/gitProcessLimit.js'

type Spawn = typeof spawn

const FILE_COUNT = GIT_COMMAND_CONCURRENCY * 5

const spawnState = vi.hoisted(() => ({
  active: 0,
  args: [] as string[][],
  max: 0,
  total: 0,
}))

const fsState = vi.hoisted(() => ({ realpathCalls: [] as string[] }))

vi.mock(import('node:fs'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    realpathSync: ((...args: Parameters<typeof actual.realpathSync>) => {
      fsState.realpathCalls.push(String(args[0]))

      return actual.realpathSync(...args)
    }) as typeof actual.realpathSync,
  }
})

vi.mock(import('node:child_process'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    spawn: ((...args: Parameters<Spawn>) => {
      spawnState.active += 1
      spawnState.total += 1
      spawnState.args.push(args[1] as string[])
      spawnState.max = Math.max(spawnState.max, spawnState.active)

      const child = actual.spawn(...args)

      child.once('close', () => {
        spawnState.active -= 1
      })

      return child
    }) as Spawn,
  }
})

const hasGit = (): boolean => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })

    return true
  } catch {
    return false
  }
}

const git = (cwd: string, args: string[]): void => {
  execFileSync('git', args, {
    cwd,
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
    stdio: 'ignore',
  })
}

const commitAll = (cwd: string): void => {
  git(cwd, ['add', '.'])
  git(cwd, ['-c', 'commit.gpgsign=false', 'commit', '-qm', 'init'])
}

const createRepo = (): {
  dir: string
  filepaths: string[]
  cleanup: () => void
} => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'vp-git-commits-')))
  const filepaths = Array.from(
    { length: FILE_COUNT },
    (_, index) => `page-${index}.md`,
  )

  for (const filepath of filepaths)
    writeFileSync(path.join(dir, filepath), `# ${filepath}\n`)

  git(dir, ['init', '-q'])
  commitAll(dir)

  return {
    dir,
    filepaths,
    cleanup: (): void => {
      rmSync(dir, { force: true, recursive: true })
    },
  }
}

describe.skipIf(!hasGit())('get commits', () => {
  it('should collect the commits of every file', async () => {
    const { dir, filepaths, cleanup } = createRepo()

    try {
      spawnState.max = 0
      spawnState.total = 0

      const commits = await getCommits(filepaths, dir, {
        changelog: false,
        contributors: false,
      })

      expect(commits).toHaveLength(1)
      expect(commits[0].filepaths).toHaveLength(FILE_COUNT)
      expect(spawnState.total).toBeGreaterThanOrEqual(FILE_COUNT)
    } finally {
      cleanup()
    }
  })

  it('should resolve the real path once per directory', async () => {
    const { dir, filepaths, cleanup } = createRepo()

    try {
      fsState.realpathCalls = []

      await getCommits(filepaths, dir, {
        changelog: false,
        contributors: false,
      })

      // every page lives in the same directory, so the directory and the
      // repository root are resolved exactly once each
      expect(fsState.realpathCalls).toHaveLength(2)
    } finally {
      cleanup()
    }
  })

  it('should only request the latest commit when only the update time is needed', async () => {
    const { dir, filepaths, cleanup } = createRepo()
    const [filepath] = filepaths

    try {
      writeFileSync(path.join(dir, filepath), '# updated\n')
      commitAll(dir)

      spawnState.args = []

      const commits = await getCommits([filepath], dir, {
        changelog: false,
        contributors: false,
        createdTime: false,
      })

      const logArgs = spawnState.args.find((args) => args[0] === 'log')

      expect(logArgs).toContain('--max-count=1')
      expect(logArgs).not.toContain('--follow')
      expect(commits).toHaveLength(1)
    } finally {
      cleanup()
    }
  })

  it('should collect the whole history when the creation time is needed', async () => {
    const { dir, filepaths, cleanup } = createRepo()
    const [filepath] = filepaths

    try {
      writeFileSync(path.join(dir, filepath), '# updated\n')
      commitAll(dir)

      spawnState.args = []

      const commits = await getCommits([filepath], dir, {
        changelog: false,
        contributors: false,
        createdTime: true,
      })

      const logArgs = spawnState.args.find((args) => args[0] === 'log')

      expect(logArgs).toContain('--max-count=-1')
      expect(logArgs).toContain('--follow')
      expect(commits).toHaveLength(2)
    } finally {
      cleanup()
    }
  })

  it('should keep the full history when the changelog needs it', async () => {
    const { dir, filepaths, cleanup } = createRepo()
    const [filepath] = filepaths

    try {
      writeFileSync(path.join(dir, filepath), '# updated\n')
      commitAll(dir)

      spawnState.args = []

      const commits = await getCommits([filepath], dir, {
        changelog: {},
        contributors: false,
        createdTime: false,
      })

      const logArgs = spawnState.args.find((args) => args[0] === 'log')

      expect(logArgs).toContain('--max-count=-1')
      expect(logArgs).toContain('--follow')
      expect(commits).toHaveLength(2)
    } finally {
      cleanup()
    }
  })

  it('should not let commit content pollute the log parsing', async () => {
    const { dir, filepaths, cleanup } = createRepo()
    const [filepath] = filepaths

    try {
      writeFileSync(path.join(dir, filepath), '# changed\n')
      git(dir, ['add', '.'])
      git(dir, [
        '-c',
        'commit.gpgsign=false',
        'commit',
        '-qm',
        'feat: use [|] in the subject',
        '-m',
        'first line \\|/\nsecond line [|] tokens',
      ])

      const commits = await getCommits([filepath], dir, {
        changelog: true,
        contributors: true,
      })

      expect(commits).toHaveLength(2)
      expect(commits[0].message).toBe('feat: use [|] in the subject')
      expect(commits[0].body).toBe('first line \\|/\nsecond line [|] tokens')
    } finally {
      cleanup()
    }
  })

  it('should cap the number of concurrent git processes', async () => {
    const { dir, filepaths, cleanup } = createRepo()

    try {
      spawnState.max = 0

      await getCommits(filepaths, dir, {
        changelog: false,
        contributors: false,
      })

      expect(spawnState.max).toBe(GIT_COMMAND_CONCURRENCY)
      expect(spawnState.active).toBe(0)
    } finally {
      cleanup()
    }
  })

  it('should share the concurrency limit across calls', async () => {
    const { dir, filepaths, cleanup } = createRepo()

    try {
      spawnState.max = 0

      await Promise.all([
        getCommits(filepaths, dir, { changelog: false, contributors: false }),
        getCommits(filepaths, dir, { changelog: false, contributors: false }),
      ])

      expect(spawnState.max).toBeLessThanOrEqual(GIT_COMMAND_CONCURRENCY)
    } finally {
      cleanup()
    }
  })

  it('should attach the remote url of a nested repository', async () => {
    const { dir, cleanup } = createRepo()
    const nestedDir = path.join(dir, 'nested')

    try {
      mkdirSync(nestedDir)
      git(nestedDir, ['init', '-q'])
      writeFileSync(path.join(nestedDir, 'page-a.md'), '# page a\n')
      writeFileSync(path.join(nestedDir, 'page-b.md'), '# page b\n')
      commitAll(nestedDir)
      git(nestedDir, [
        'remote',
        'add',
        'origin',
        'https://github.com/vuepress/nested.git',
      ])

      const first = await getCommits(['nested/page-a.md'], dir, {
        changelog: false,
        contributors: false,
      })

      expect(first).toHaveLength(1)
      expect(first[0].submodule).toStrictEqual({
        repoUrl: 'https://github.com/vuepress/nested',
      })

      // the remote url is cached per repository root, so a later page of the
      // same repository keeps the value resolved for the first page
      git(nestedDir, [
        'remote',
        'set-url',
        'origin',
        'https://github.com/vuepress/updated.git',
      ])

      const second = await getCommits(['nested/page-b.md'], dir, {
        changelog: false,
        contributors: false,
      })

      expect(second).toHaveLength(1)
      expect(second[0].submodule).toStrictEqual({
        repoUrl: 'https://github.com/vuepress/nested',
      })
    } finally {
      cleanup()
    }
  })
})
