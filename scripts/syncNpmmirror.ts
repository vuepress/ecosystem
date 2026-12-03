/**
 * Trigger the npmmirror sync of every package of the workspace.
 *
 * 触发工作区中每个包的 npmmirror 同步。
 */

import { runSyncNpmmirror } from './npmmirror.js'

process.exitCode = await runSyncNpmmirror()
