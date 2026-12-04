import semver from 'semver'

import type { PackageManager } from './packageManager.js'
import { getRegistry } from './registry.js'
import { retry } from './retry.js'

type VersionTag = 'auto' | 'latest' | 'next'

type DistTags = Record<string, unknown>

/**
 * Read a dist-tag from the registry response
 *
 * A tag is only usable when the registry publishes it as a non-empty string, as
 * a JSON response may miss it or contain an unexpected value.
 *
 * @param distTags - The dist-tags of a package / 包的 dist-tags
 * @param tag - The tag to read / 要读取的 tag
 * @returns The version of the tag, or `undefined` when it is not published /
 *   tag 对应的版本，未发布时为 `undefined`
 */
const getDistTag = (distTags: DistTags, tag: string): string | undefined => {
  const version = distTags[tag]

  return typeof version === 'string' && version ? version : undefined
}

/**
 * Check whether a version is newer than another one
 *
 * An unparsable version is treated as not newer instead of throwing, as the
 * registry data is out of our control.
 *
 * @param version - The version to check / 要检查的版本
 * @param than - The version to compare with / 用于比较的版本
 * @returns Whether `version` is newer than `than` / `version` 是否比 `than` 新
 */
const isNewerVersion = (version: string, than: string): boolean => {
  try {
    return semver.gt(version, than)
  } catch {
    return false
  }
}

/**
 * Pick the newer of the `next` and `latest` versions
 *
 * @param next - The version of the `next` tag / `next` tag 的版本
 * @param latest - The version of the `latest` tag / `latest` tag 的版本
 * @returns The newer version / 较新的版本
 */
const getNewestVersion = (
  next: string | undefined,
  latest: string | undefined,
): string | undefined => {
  if (!next) return latest
  if (!latest) return next

  return isNewerVersion(next, latest) ? next : latest
}

/**
 * Select the version to install from the dist-tags of a package
 *
 * A package does not necessarily publish every tag, so the result falls back to
 * the other tag instead of becoming `undefined`. `next` and `auto` also compare
 * both tags, so a stable release that is newer than its prerelease is never
 * downgraded.
 *
 * @param distTags - The dist-tags of a package / 包的 dist-tags
 * @param tag - The tag to install / 要安装的 tag
 * @returns The selected version, or `undefined` when the registry publishes
 *   neither tag / 选中的版本，两个 tag 都未发布时为 `undefined`
 */
const selectVersion = (
  distTags: DistTags,
  tag: VersionTag,
): string | undefined => {
  const next = getDistTag(distTags, 'next')
  const latest = getDistTag(distTags, 'latest')

  return tag === 'latest' ? (latest ?? next) : getNewestVersion(next, latest)
}

/** Timeout of one registry request in milliseconds. 单次 registry 请求的超时时间（毫秒）。 */
const REQUEST_TIMEOUT = 15_000

export const getVersion = async (
  packageManager: PackageManager,
  packageName: string,
  tag: VersionTag = 'auto',
  cwd = process.cwd(),
  retries = 3,
): Promise<string> => {
  const registry = getRegistry(packageManager, cwd)
  const infoUrl = `${registry}-/package/${packageName}/dist-tags`

  const getVersionInfo = async (): Promise<DistTags> => {
    const url = new URL(infoUrl)
    const headers: Record<string, string> = {}

    // `fetch` rejects a URL carrying credentials, while the former `https.get`
    // request sent them as basic auth.
    if (url.username || url.password) {
      headers.authorization = `Basic ${Buffer.from(
        `${decodeURIComponent(url.username)}:${decodeURIComponent(url.password)}`,
      ).toString('base64')}`
      url.username = ''
      url.password = ''
    }

    const response = await fetch(url.href, {
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    })

    if (response.status !== 200) {
      throw new Error(
        `Failed to get version info: HTTP ${response.status} ${response.statusText}`,
      )
    }

    return (await response.json()) as DistTags
  }

  let distTags: DistTags

  try {
    distTags = await retry(getVersionInfo, retries, (times) => {
      // oxlint-disable-next-line no-console
      console.log(`Get ${packageName} version failed, [${times}/${retries}]`)
    })
  } catch {
    throw new Error(
      `Failed to get ${packageName} version!\n Can not get version info from ${infoUrl}`,
    )
  }

  const version = selectVersion(distTags, tag)

  if (!version) {
    throw new Error(
      `Failed to get ${packageName} version!\n No "${tag}" version is published in ${infoUrl}`,
    )
  }

  return version
}
