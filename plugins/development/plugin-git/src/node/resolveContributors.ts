import type { GitContributorInfo, KnownGitProvider } from '../shared/index.js'
import type { ContributorsOptions } from './options.js'
import type { MergedRawCommit } from './typings.js'
import {
  checkGithubUsername,
  digestSHA256,
  getContributorInfo,
  getUserNameWithNoreplyEmail,
} from './utils/index.js'

/**
 * Get the gravatar url of an email
 *
 * 获取邮箱的 gravatar 地址
 *
 * @param email - The email / 邮箱
 * @param fallback - The value to hash when the email is empty / 邮箱为空时用于计算哈希的值
 * @returns The gravatar url / gravatar 地址
 */
const getGravatarUrl = (
  email: string | undefined,
  fallback = email ?? '',
): string =>
  `https://gravatar.com/avatar/${digestSHA256((email?.trim() || fallback).toLowerCase())}?d=retro`

/**
 * Merge noreply contributors into the contributor with the same name
 *
 * 将 noreply 贡献者合并到同名贡献者中
 *
 * @param contributors - The contributors / 贡献者列表
 * @returns The merged contributors / 合并后的贡献者列表
 */
const mergeNoreplyContributors = (
  contributors: GitContributorInfo[],
): GitContributorInfo[] =>
  contributors.filter((item, index, self) => {
    // If one of the contributors is a "noreply" email address, and there's
    // already a contributor with the same name, it is very likely a duplicate,
    // so it can be removed.
    if (/no-?reply/u.test(item.email.split('@')[1])) {
      const realIndex = self.findIndex(
        (info, infoIndex) => infoIndex !== index && info.name === item.name,
      )
      if (realIndex !== -1) {
        // Update the "real" contributor to also include the noreply's commits
        self[realIndex].commits += item.commits
        return false
      }
      return true
    }
    return true
  })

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
// oxlint-disable-next-line complexity
export const getRawContributors = (
  commits: MergedRawCommit[],
  options: ContributorsOptions,
  gitProvider: KnownGitProvider | null,
): GitContributorInfo[] => {
  const contributors = new Map<string, GitContributorInfo>()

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
      const username = config?.username ?? usernameWithNoreplyEmail

      const contributor = contributors.get(username ?? name)

      if (contributor) {
        contributor.commits += 1
        // try to rewrite the no-reply email to a genuine email
        if (contributor.email.includes('@users.noreply.github.com'))
          contributor.email = config?.email ?? email
      } else {
        const item: GitContributorInfo = {
          name: config?.name ?? username ?? name,
          // if `username` not found, check if `name` is a valid github username
          username:
            username ??
            (gitProvider === 'github' && checkGithubUsername(name) ? name : ''),
          email: config?.email || email,
          commits: 1,
        }

        if (options.avatar) {
          item.avatar =
            config?.avatar ??
            (item.username
              ? options.avatarPattern?.replace(':username', item.username)
              : null) ??
            (gitProvider === 'github' && item.username
              ? `https://avatars.githubusercontent.com/${item.username}?v=4`
              : getGravatarUrl(email))
        }

        const url =
          config?.url ??
          (gitProvider === 'github' && item.username
            ? `https://github.com/${item.username}`
            : undefined)

        if (url) item.url = url

        contributors.set(username ?? name, item)
      }
    }
  }

  return mergeNoreplyContributors([...contributors.values()])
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
