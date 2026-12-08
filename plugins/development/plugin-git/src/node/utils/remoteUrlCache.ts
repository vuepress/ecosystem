import { getRemoteUrl } from './inferGitProvider.js'

const remoteUrlCache = new Map<string, string | null>()

/**
 * Get the remote URL of a repository, memoized per repository root. Submodule
 * pages resolve the same root on every page, so the synchronous git call is
 * only made once.
 *
 * 获取仓库的远程 URL，按仓库根目录缓存。子模块页面每页都会解析同一个根目录，因此同步的 git 调用只会执行一次。
 *
 * @param gitRoot - Git repository root / Git 仓库根目录
 * @returns The remote URL, or null if it cannot be determined / 远程 URL，无法确定时返回
 *   null
 */
export const getCachedRemoteUrl = (gitRoot: string): string | null => {
  if (!remoteUrlCache.has(gitRoot))
    remoteUrlCache.set(gitRoot, getRemoteUrl(gitRoot))

  return remoteUrlCache.get(gitRoot) ?? null
}

/**
 * Clear the cached remote URLs.
 *
 * 清除缓存的远程 URL。
 */
export const clearRemoteUrlCache = (): void => {
  remoteUrlCache.clear()
}
