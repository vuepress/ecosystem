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

import { describe, expect, it } from 'vitest'

import { generateScraperConfig } from '../../src/cli/generateScraperConfig.js'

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

describe(generateScraperConfig, () => {
  it('should resolve a relative source directory before using git', async () => {
    const originalCwd = process.cwd()
    const repoDir = realpathSync(
      mkdtempSync(path.join(tmpdir(), 'vp-meilisearch-')),
    )
    const scraperPath = path.join(
      repoDir,
      'docs',
      '.vuepress',
      'meilisearch-config.json',
    )

    try {
      mkdirSync(path.dirname(scraperPath), { recursive: true })
      writeFileSync(
        scraperPath,
        JSON.stringify({ start_urls: ['https://example.com/'] }),
      )

      git(repoDir, ['init'])
      git(repoDir, ['config', 'user.email', 'test@example.com'])
      git(repoDir, ['config', 'user.name', 'Test'])
      git(repoDir, ['add', '.'])
      git(repoDir, ['commit', '-m', 'init'])

      // Stage a non-markdown change, so the git status check has a result to parse
      writeFileSync(
        scraperPath,
        JSON.stringify({
          start_urls: ['https://example.com/'],
          custom_settings: {},
        }),
      )
      git(repoDir, ['add', '.'])

      process.chdir(repoDir)

      await expect(
        generateScraperConfig('docs', undefined, { fullScrape: false }),
      ).resolves.toBe('skip')
    } finally {
      process.chdir(originalCwd)
      rmSync(repoDir, { force: true, recursive: true })
    }
  })
})
