import { execFileSync } from 'node:child_process'
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { clearGitRepoRootCache } from '../../src/node/utils/getCommits.js'
import {
  clearRemoteUrlCache,
  getCachedRemoteUrl,
} from '../../src/node/utils/remoteUrlCache.js'

const createRepo = (): { dir: string; cleanup: () => void } => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'vp-git-remote-')))

  clearRemoteUrlCache()
  execFileSync('git', ['init', '-q', dir], { stdio: 'ignore' })

  return {
    dir,
    cleanup: (): void => {
      clearRemoteUrlCache()
      rmSync(dir, { force: true, recursive: true })
    },
  }
}

const addRemote = (dir: string, url: string): void => {
  execFileSync('git', ['remote', 'add', 'origin', url], { cwd: dir })
}

const updateRemote = (dir: string, url: string): void => {
  execFileSync('git', ['remote', 'set-url', 'origin', url], { cwd: dir })
}

const hasGit = (): boolean => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })

    return true
  } catch {
    return false
  }
}

describe.skipIf(!hasGit())('cached remote url', () => {
  it('should return the remote url of the repository', () => {
    const { dir, cleanup } = createRepo()

    try {
      addRemote(dir, 'https://github.com/vuepress/ecosystem.git')

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/ecosystem.git',
      )
    } finally {
      cleanup()
    }
  })

  it('should cache the remote url per repository root', () => {
    const first = createRepo()
    const second = createRepo()

    try {
      addRemote(first.dir, 'https://github.com/vuepress/first.git')
      addRemote(second.dir, 'https://github.com/vuepress/second.git')

      expect(getCachedRemoteUrl(first.dir)).toBe(
        'https://github.com/vuepress/first.git',
      )
      expect(getCachedRemoteUrl(second.dir)).toBe(
        'https://github.com/vuepress/second.git',
      )

      // the cached values are returned without asking git again
      updateRemote(first.dir, 'https://github.com/vuepress/updated.git')

      expect(getCachedRemoteUrl(first.dir)).toBe(
        'https://github.com/vuepress/first.git',
      )
      expect(getCachedRemoteUrl(second.dir)).toBe(
        'https://github.com/vuepress/second.git',
      )
    } finally {
      first.cleanup()
      second.cleanup()
    }
  })

  it('should read the remote url again after the cache is cleared', () => {
    const { dir, cleanup } = createRepo()

    try {
      addRemote(dir, 'https://github.com/vuepress/ecosystem.git')

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/ecosystem.git',
      )

      updateRemote(dir, 'https://github.com/vuepress/new.git')
      clearRemoteUrlCache()

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/new.git',
      )
    } finally {
      cleanup()
    }
  })

  it('should cache a missing remote url', () => {
    const { dir, cleanup } = createRepo()

    try {
      expect(getCachedRemoteUrl(dir)).toBeNull()

      addRemote(dir, 'https://github.com/vuepress/ecosystem.git')

      expect(getCachedRemoteUrl(dir)).toBeNull()

      clearRemoteUrlCache()

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/ecosystem.git',
      )
    } finally {
      cleanup()
    }
  })

  it('should clear the remote cache together with the repository root cache', () => {
    const { dir, cleanup } = createRepo()

    try {
      addRemote(dir, 'https://github.com/vuepress/ecosystem.git')

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/ecosystem.git',
      )

      updateRemote(dir, 'https://github.com/vuepress/updated.git')
      clearGitRepoRootCache()

      expect(getCachedRemoteUrl(dir)).toBe(
        'https://github.com/vuepress/updated.git',
      )
    } finally {
      cleanup()
    }
  })
})
