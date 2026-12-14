import type { SpawnSyncReturns } from 'node:child_process'
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import path from 'node:path'

/**
 * Gets the relative path from git root to the current directory
 *
 * Both paths are resolved with `realpath` before comparison, so symlinked paths
 * and platform-specific separators are handled. The result uses forward slashes
 * to match Git output. Returns an empty string when `cwd` is the repository
 * root, and throws when `cwd` is outside the repository.
 *
 * 获取从 git 根目录到当前目录的相对路径
 *
 * 比较前会通过 `realpath` 解析两个路径，因此可以处理符号链接和平台特定的分隔符。返回值使用正斜杠以匹配 Git 输出。当 `cwd`
 * 是仓库根目录时返回空字符串，当 `cwd` 位于仓库之外时抛出错误。
 *
 * @param cwd - Current working directory / 当前工作目录
 * @returns Relative path from git root to cwd, using forward slashes, or an
 *   empty string if cwd is the git root / 从 git 根目录到 cwd 的相对路径（使用正斜杠），如果 cwd 是
 *   git 根目录则为空字符串
 */
export const getGitRelativePath = (cwd = process.cwd()): string => {
  let gitProcess: SpawnSyncReturns<string>

  try {
    // Get the git root directory
    gitProcess = spawnSync('git', ['rev-parse', '--show-toplevel'], {
      cwd,
      encoding: 'utf-8',
    })
  } catch (err) {
    throw new Error(
      `Failed to spawn 'git' process: ${(err as Error).message}`,
      { cause: err },
    )
  }

  const { error, status, stderr, stdout } = gitProcess

  if (error) throw new Error(`Failed to start git process: ${error.message}`)

  if (status !== 0)
    throw new Error(`Git command failed with exit code ${status}: ${stderr}`)

  const gitRootPath = stdout.trim()

  let resolvedCwd: string
  let resolvedGitRootPath: string

  try {
    // Resolve symlinks and platform-specific separators before comparing
    resolvedCwd = realpathSync(path.resolve(cwd))
    resolvedGitRootPath = realpathSync(path.resolve(gitRootPath))
  } catch (err) {
    throw new Error(
      `Failed to resolve the repository path: ${(err as Error).message}`,
      { cause: err },
    )
  }

  const relativePath = path.relative(resolvedGitRootPath, resolvedCwd)

  // If cwd is already the git root, return empty string
  if (!relativePath) return ''

  // Reject relative paths that escape the repository
  if (
    relativePath === '..' ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error(
      `Current directory ${cwd} is not within the git repository root ${gitRootPath}`,
    )
  }

  // Git reports paths with forward slashes on every platform
  return relativePath.split(path.sep).join('/')
}

export const getWorkspaceStatus = (cwd = process.cwd()): string => {
  let gitProcess: SpawnSyncReturns<string>

  try {
    gitProcess = spawnSync('git', ['status', '--porcelain'], {
      cwd,
      encoding: 'utf-8',
    })
  } catch (err) {
    throw new Error(
      `Failed to spawn 'git' process: ${(err as Error).message}`,
      { cause: err },
    )
  }

  const { error, status, stderr, stdout } = gitProcess

  if (error) throw new Error(`Failed to start git process: ${error.message}`)

  if (status !== 0)
    throw new Error(`Git command failed with exit code ${status}: ${stderr}`)

  return stdout.trim()
}

/**
 * Gets files changed in the last N commits
 *
 * @param cwd - Current working directory
 * @param diffDepth - Number of commits to look back (default: 1, i.e.
 *   HEAD~1..HEAD)
 * @returns Array of changed file paths relative to the git root
 */
export const getChangedFilesByDiff = (
  cwd = process.cwd(),
  diffDepth = 1,
): string[] => {
  let gitProcess: SpawnSyncReturns<string>

  try {
    gitProcess = spawnSync(
      'git',
      ['diff', `HEAD~${diffDepth}`, 'HEAD', '--name-only'],
      {
        cwd,
        encoding: 'utf-8',
      },
    )
  } catch (err) {
    throw new Error(
      `Failed to spawn 'git' process: ${(err as Error).message}`,
      { cause: err },
    )
  }

  const { error, status, stderr, stdout } = gitProcess

  if (error) throw new Error(`Failed to start git process: ${error.message}`)

  if (status !== 0)
    throw new Error(`Git command failed with exit code ${status}: ${stderr}`)

  return stdout.trim().split('\n').filter(Boolean)
}

/**
 * Parse git status output and return file paths
 *
 * @param status - Output from `git status --porcelain`
 * @returns Array of changed file paths
 * @throws {Error} Error if there are unstaged or untracked files
 */
export const parseGitStatus = (status: string): string[] => {
  const changedFiles: string[] = []

  // Handle empty status case
  if (!status) return []

  status.split('\n').forEach((line) => {
    if (!line) return

    const [statusX, statusY] = line

    // Check for unstaged changes or untracked files
    if (
      (statusY !== ' ' && statusY !== '?' && statusX === ' ') ||
      line.startsWith('??')
    ) {
      throw new Error(
        'There are unstaged/untracked files in the workspace. Please stage or remove them before proceeding.',
      )
    }

    const filePath =
      // For renamed files, get the new path (after "->")
      statusX === 'R' || statusX === 'C'
        ? line.slice(3).split(' -> ')[1]
        : line.slice(3)

    changedFiles.push(filePath)
  })

  return changedFiles
}

/**
 * Get changed files based on repository state
 *
 * @param cwd - Current working directory
 * @param diffDepth - Number of commits to look back when using diff (default: 1)
 * @returns Array of changed file paths
 */
export const getChangedFiles = (
  cwd = process.cwd(),
  diffDepth = 1,
): string[] => {
  const status = getWorkspaceStatus(cwd)

  return status ? parseGitStatus(status) : getChangedFilesByDiff(cwd, diffDepth)
}
