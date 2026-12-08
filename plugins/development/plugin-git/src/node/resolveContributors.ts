import type { GitContributorInfo, KnownGitProvider } from '../shared/index.js'
import type { ContributorInfo, ContributorsOptions } from './options.js'
import type { MergedRawCommit } from './typings.js'
import {
  checkGithubUsername,
  digestMD5,
  getContributorInfo,
  getUserNameWithNoreplyEmail,
} from './utils/index.js'

interface ContributorMeta {
  /** Names of the commit authors / 提交作者名称 */
  authorNames: Set<string>
  /** Matched contributor info / 匹配到的贡献者信息 */
  config: ContributorInfo | null
  /**
   * Whether the username comes from `info` or a noreply email / 用户名是否来自 `info`
   * 或 noreply 邮箱
   */
  hasTrustedUsername: boolean
}

const RE_NOREPLY_EMAIL = /no-?reply/u

const isNoreplyEmail = (email: string): boolean =>
  RE_NOREPLY_EMAIL.test(email.split('@')[1] ?? '')

/**
 * Get the gravatar url of an email
 *
 * Gravatar expects the MD5 hex digest of the trimmed, lowercase email.
 *
 * 获取邮箱的 gravatar 地址
 *
 * Gravatar 要求使用经过去除首尾空格并转为小写后的邮箱的 MD5 十六进制摘要。
 *
 * @param email - The email / 邮箱
 * @param fallback - The value to hash when the email is empty / 邮箱为空时用于计算哈希的值
 * @returns The gravatar url / gravatar 地址
 */
const getGravatarUrl = (
  email: string | undefined,
  fallback = email ?? '',
): string =>
  `https://gravatar.com/avatar/${digestMD5((email?.trim() || fallback).toLowerCase())}?d=retro`

/**
 * Find the contributor that may duplicate a noreply contributor
 *
 * The display name of a noreply contributor is its username, so the author
 * names and the username are compared as well. Contributors with different
 * trusted usernames are not duplicates, even when they share an author name.
 *
 * 查找可能与 noreply 贡献者重复的贡献者
 *
 * Noreply 贡献者的显示名称是用户名，因此还会比较作者名称与用户名。可信用户名不同的贡献者即使作者名称相同，也不是重复项。
 *
 * @param item - The noreply contributor / noreply 贡献者
 * @param index - The index of the noreply contributor / noreply 贡献者的索引
 * @param contributors - The contributors / 贡献者列表
 * @param meta - The contributor metadata / 贡献者元数据
 * @param removed - The contributors that have been merged / 已被合并的贡献者
 * @returns The index of the duplicate, or `-1` / 重复项的索引，不存在时为 `-1`
 */
const findDuplicateIndex = (
  item: GitContributorInfo,
  index: number,
  contributors: GitContributorInfo[],
  meta: WeakMap<GitContributorInfo, ContributorMeta>,
  removed: Set<GitContributorInfo>,
): number => {
  const itemMeta = meta.get(item)
  const itemUsername = item.username.toLowerCase()
  const itemNames = new Set([
    item.name.toLowerCase(),
    ...(itemMeta?.authorNames ?? []),
  ])

  return contributors.findIndex((info, infoIndex) => {
    if (infoIndex === index || removed.has(info)) return false

    const infoMeta = meta.get(info)

    // Different trusted usernames mean different accounts
    if (
      itemMeta?.hasTrustedUsername &&
      infoMeta?.hasTrustedUsername &&
      itemUsername !== info.username.toLowerCase()
    )
      return false

    const infoNames = new Set([
      info.name.toLowerCase(),
      ...(infoMeta?.authorNames ?? []),
    ])

    return (
      [...itemNames].some((name) => infoNames.has(name)) ||
      (itemUsername !== '' && info.username.toLowerCase() === itemUsername)
    )
  })
}

/**
 * Merge noreply contributors into the contributor with the same identity
 *
 * 将 noreply 贡献者合并到身份相同的贡献者中
 *
 * @param contributors - The contributors / 贡献者列表
 * @param meta - The contributor metadata / 贡献者元数据
 * @returns The merged contributors / 合并后的贡献者列表
 */
const mergeNoreplyContributors = (
  contributors: GitContributorInfo[],
  meta: WeakMap<GitContributorInfo, ContributorMeta>,
): GitContributorInfo[] => {
  const removed = new Set<GitContributorInfo>()

  return contributors.filter((item, index, self) => {
    if (!isNoreplyEmail(item.email)) return true

    const duplicateIndex = findDuplicateIndex(item, index, self, meta, removed)

    if (duplicateIndex === -1) return true

    const target = self[duplicateIndex]
    // Update the "real" contributor to also include the noreply's commits
    target.commits += item.commits

    const targetMeta = meta.get(target)
    const itemMeta = meta.get(item)

    if (targetMeta && itemMeta) {
      for (const authorName of itemMeta.authorNames)
        targetMeta.authorNames.add(authorName)

      if (!targetMeta.config && itemMeta.config) {
        targetMeta.config = itemMeta.config
        if (itemMeta.config.name) target.name = itemMeta.config.name
      }

      // A username from `info` or a noreply email is more reliable than the
      // one inferred from the author name.
      if (!targetMeta.hasTrustedUsername && itemMeta.hasTrustedUsername) {
        target.username = item.username
        targetMeta.hasTrustedUsername = true
      }
    }

    removed.add(item)

    return false
  })
}

/**
 * Resolve the avatar and url of a contributor
 *
 * 解析贡献者的头像与访问地址
 *
 * @param item - The contributor / 贡献者
 * @param config - The matched contributor info / 匹配到的贡献者信息
 * @param options - Contributors options / 贡献者选项
 * @param gitProvider - Git provider / Git 提供商
 */
const resolveContributorIdentity = (
  item: GitContributorInfo,
  config: ContributorInfo | null,
  options: ContributorsOptions,
  gitProvider: KnownGitProvider | null,
): void => {
  if (options.avatar) {
    item.avatar =
      config?.avatar ??
      (item.username
        ? options.avatarPattern?.replace(':username', item.username)
        : null) ??
      (gitProvider === 'github' && item.username
        ? `https://avatars.githubusercontent.com/${item.username}?v=4`
        : getGravatarUrl(item.email, item.username))
  }

  const url =
    config?.url ??
    (gitProvider === 'github' && item.username
      ? `https://github.com/${item.username}`
      : undefined)

  if (url) item.url = url
}

/**
 * Resolve the username of a contributor
 *
 * 解析贡献者的用户名
 *
 * @param name - The commit author name / 提交作者名称
 * @param trustedUsername - The username from `info` or a noreply email / 来自
 *   `info` 或 noreply 邮箱的用户名
 * @param gitProvider - Git provider / Git 提供商
 * @returns The username / 用户名
 */
const resolveUsername = (
  name: string,
  trustedUsername: string | null | undefined,
  gitProvider: KnownGitProvider | null,
): string =>
  trustedUsername ??
  (gitProvider === 'github' && checkGithubUsername(name) ? name : '')

/**
 * Get raw contributors from commits
 *
 * 从提交记录中获取原始贡献者信息
 *
 * @param commits - Git commits / Git 提交记录
 * @param options - Contributors options / 贡献者选项
 * @param gitProvider - Git provider / Git 提供商
 * @returns Raw contributors / 原始贡献者信息
 */
export const getRawContributors = (
  commits: MergedRawCommit[],
  options: ContributorsOptions,
  gitProvider: KnownGitProvider | null,
): GitContributorInfo[] => {
  const contributors = new Map<string, GitContributorInfo>()
  const meta = new WeakMap<GitContributorInfo, ContributorMeta>()

  // copy and reverse commits
  for (const commit of [...commits].reverse()) {
    const authors = [
      { name: commit.author, email: commit.email },
      ...commit.coAuthors,
    ]

    for (const { name, email } of authors) {
      const usernameWithNoreplyEmail = getUserNameWithNoreplyEmail(email)
      const config = getContributorInfo(
        { name: usernameWithNoreplyEmail ?? name, email },
        options.info,
      )

      // Only trust the username from `info` and `noreply email`.
      const trustedUsername = config?.username ?? usernameWithNoreplyEmail
      const username = resolveUsername(name, trustedUsername, gitProvider)

      const contributor = contributors.get(trustedUsername ?? name)

      if (contributor) {
        contributor.commits += 1
        meta.get(contributor)?.authorNames.add(name.toLowerCase())
        // try to rewrite the no-reply email to a genuine email
        if (contributor.email.includes('@users.noreply.github.com'))
          contributor.email = config?.email ?? email
      } else {
        const item: GitContributorInfo = {
          name: config?.name ?? trustedUsername ?? name,
          username,
          email: config?.email || email,
          commits: 1,
        }

        meta.set(item, {
          authorNames: new Set([name.toLowerCase()]),
          config,
          hasTrustedUsername: Boolean(trustedUsername),
        })

        contributors.set(trustedUsername ?? name, item)
      }
    }
  }

  return mergeNoreplyContributors([...contributors.values()], meta).map(
    (item) => {
      resolveContributorIdentity(
        item,
        meta.get(item)?.config ?? null,
        options,
        gitProvider,
      )

      return item
    },
  )
}

/**
 * Resolve contributors
 *
 * 解析贡献者
 *
 * @param commits - Git commits / Git 提交记录
 * @param gitProvider - Git provider / Git 提供商
 * @param options - Contributors options / 贡献者选项
 * @param extraContributors - Extra contributors / 额外贡献者
 * @returns Resolved contributors / 解析后的贡献者
 */
export const resolveContributors = (
  commits: MergedRawCommit[],
  gitProvider: KnownGitProvider | null,
  options: ContributorsOptions,
  extraContributors: string[] = [],
): GitContributorInfo[] => {
  const contributors = getRawContributors(commits, options, gitProvider)

  if (options.info?.length && extraContributors.length > 0) {
    for (const extraContributor of extraContributors) {
      if (
        contributors.every(
          (item) =>
            item.username !== extraContributor &&
            item.name !== extraContributor,
        )
      ) {
        const contributorInfo = getContributorInfo(
          { name: extraContributor },
          options.info,
        )

        if (!contributorInfo) continue

        const result: GitContributorInfo = {
          name: contributorInfo.name ?? extraContributor,
          username: contributorInfo.username,
          email: contributorInfo.email ?? '',
          commits: 0,
        }

        const url =
          contributorInfo.url ??
          (gitProvider === 'github'
            ? `https://github.com/${contributorInfo.username}`
            : null)

        if (options.avatar) {
          result.avatar =
            contributorInfo.avatar ??
            options.avatarPattern?.replace(
              ':username',
              contributorInfo.username,
            ) ??
            (gitProvider === 'github'
              ? `https://avatars.githubusercontent.com/${contributorInfo.username}?v=4`
              : getGravatarUrl(contributorInfo.email, contributorInfo.username))
        }

        if (url) result.url = url

        contributors.push(result)
      }
    }
  }

  return options.transform?.(contributors) ?? contributors
}
