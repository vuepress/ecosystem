/**
 * Resolve the npm dist-tag of the release from the versions being published, so
 * a stable release reaches `latest` and a prerelease never does.
 *
 * 根据待发布的版本号解析本次发布使用的 npm dist-tag，使稳定版发布到 `latest`，而预发布版永远不会发布到 `latest`。
 */

import { runDistTag } from './distTag.js'

process.exitCode = await runDistTag(process.argv[2])
