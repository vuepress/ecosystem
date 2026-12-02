import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { getGitRelativePath } from '../../src/cli/utils.js'

/**
 * Run a git command in the given directory
 *
 * 在指定目录中运行 git 命令
 *
 * @param cwd - Working directory / 工作目录
 * @param args - Git arguments / git 参数
 */
const git = (cwd: string, args: string[]): void => {
  execFileSync('git', args, { cwd, stdio: 'ignore' })
}

/**
 * Create a temporary git repository
 *
 * 创建临时 git 仓库
 *
 * @returns The repository directory / 仓库目录
 */
const createRepo = (): string => {
  const repoDir = realpathSync(
    mkdtempSync(path.join(tmpdir(), 'vp-meilisearch-git-')),
  )

  git(repoDir, ['init'])

  return repoDir
}

describe(getGitRelativePath, () => {
  it('should return the nested source path relative to the git root', () => {
    const repoDir = createRepo()
    const sourceDir = path.join(repoDir, 'docs', 'guide')

    try {
      mkdirSync(sourceDir, { recursive: true })

      expect(getGitRelativePath(sourceDir)).toBe('docs/guide')
    } finally {
      rmSync(repoDir, { force: true, recursive: true })
    }
  })

  it('should return an empty string for the git root', () => {
    const repoDir = createRepo()

    try {
      expect(getGitRelativePath(repoDir)).toBe('')
    } finally {
      rmSync(repoDir, { force: true, recursive: true })
    }
  })

  it('should normalize mixed and redundant path separators', () => {
    const repoDir = createRepo()
    const sourceDir = path.join(repoDir, 'docs')

    try {
      mkdirSync(sourceDir, { recursive: true })

      // On Windows this mixes backslashes from `repoDir` with forward slashes
      expect(getGitRelativePath(`${repoDir}/docs/./`)).toBe('docs')
    } finally {
      rmSync(repoDir, { force: true, recursive: true })
    }
  })

  it('should resolve a symlinked source inside the repository', (context) => {
    const repoDir = createRepo()
    const sourceDir = path.join(repoDir, 'docs', 'guide')
    const linkPath = path.join(repoDir, 'link')

    try {
      mkdirSync(sourceDir, { recursive: true })

      try {
        symlinkSync(sourceDir, linkPath, 'dir')
      } catch {
        // Creating symlinks requires extra privileges on Windows
        context.skip('The platform cannot create directory symlinks')

        return
      }

      expect(getGitRelativePath(linkPath)).toBe('docs/guide')
    } finally {
      rmSync(repoDir, { force: true, recursive: true })
    }
  })

  it('should reject a path outside the repository', () => {
    const repoDir = createRepo()
    const outsideDir = realpathSync(
      mkdtempSync(path.join(tmpdir(), 'vp-meilisearch-outside-')),
    )

    try {
      expect(() => getGitRelativePath(outsideDir)).toThrow(
        /Git command failed/u,
      )
    } finally {
      rmSync(outsideDir, { force: true, recursive: true })
      rmSync(repoDir, { force: true, recursive: true })
    }
  })
})
