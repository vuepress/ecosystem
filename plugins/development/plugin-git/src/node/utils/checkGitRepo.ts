import { execFileSync } from 'node:child_process'

/**
 * Check if the directory is likely a valid Git repository root or subdirectory
 *
 * 检查目录是否为有效的 Git 仓库根目录或子目录
 *
 * @param cwd - The directory to check / 要检查的目录
 * @returns True if it's a Git repository, false otherwise / 如果是 Git 仓库则返回
 *   true，否则返回 false
 */
export const checkGitRepo = (cwd: string): boolean => {
  try {
    // Only read the repository metadata. `git status` would additionally scan
    // the whole worktree and refresh the index, which is expensive and
    // unnecessary here.
    const output = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000, // prevent hanging
    })

    return output.trim() === 'true'
  } catch {
    return false
  }
}
