import { availableParallelism } from 'node:os'

import { createLimiter } from './createLimiter.js'

/**
 * Maximum number of git processes that run at the same time. Spawning one
 * process per page is the bottleneck on large sites, so the value is capped to
 * keep the process count reasonable on machines with many cores.
 *
 * 同时运行的 git 进程上限。大型站点逐页启动进程是瓶颈，因此该值设有上限。
 */
export const GIT_COMMAND_CONCURRENCY = Math.max(
  1,
  Math.min(availableParallelism(), 8),
)

/**
 * Shared limiter for git commands.
 *
 * Git 命令的共享限制器。
 */
export const limitGitCommand = createLimiter(GIT_COMMAND_CONCURRENCY)
