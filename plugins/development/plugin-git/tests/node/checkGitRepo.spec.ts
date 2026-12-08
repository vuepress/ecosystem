import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { checkGitRepo } from '../../src/node/utils/checkGitRepo.js'

const createTempDir = (): { dir: string; cleanup: () => void } => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'vp-git-check-')))

  return {
    dir,
    cleanup: (): void => {
      rmSync(dir, { force: true, recursive: true })
    },
  }
}

const initRepo = (dir: string): void => {
  execFileSync('git', ['init', '-q', dir], { stdio: 'ignore' })
}

const hasGit = (): boolean => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })

    return true
  } catch {
    return false
  }
}

describe.skipIf(!hasGit())('check git repo', () => {
  it('should return false in a directory outside a git repository', () => {
    const { dir, cleanup } = createTempDir()

    try {
      expect(checkGitRepo(dir)).toBe(false)
    } finally {
      cleanup()
    }
  })

  it('should return false for a missing directory', () => {
    const { dir, cleanup } = createTempDir()

    try {
      expect(checkGitRepo(path.join(dir, 'missing'))).toBe(false)
    } finally {
      cleanup()
    }
  })

  it('should return true for the root of a git repository', () => {
    const { dir, cleanup } = createTempDir()

    try {
      initRepo(dir)

      expect(checkGitRepo(dir)).toBe(true)
    } finally {
      cleanup()
    }
  })

  it('should return true for a subdirectory of a git repository', () => {
    const { dir, cleanup } = createTempDir()

    try {
      const subDir = path.join(dir, 'docs')

      initRepo(dir)
      mkdirSync(subDir)

      expect(checkGitRepo(subDir)).toBe(true)
    } finally {
      cleanup()
    }
  })

  it('should return false for a bare repository', () => {
    const { dir, cleanup } = createTempDir()

    try {
      execFileSync('git', ['init', '-q', '--bare', dir], { stdio: 'ignore' })

      expect(checkGitRepo(dir)).toBe(false)
    } finally {
      cleanup()
    }
  })
})
