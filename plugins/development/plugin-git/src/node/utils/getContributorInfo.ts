import type { ContributorInfo } from '../options.js'

const toArray = <T = unknown>(value?: T | T[]): T[] =>
  Array.isArray(value) ? value : value ? [value] : []

/**
 * Find the predefined contributor info matching a contributor
 *
 * The username, an alias, the email or an email alias must match.
 *
 * 查找与贡献者匹配的预定义贡献者信息
 *
 * 用户名、别名、邮箱或邮箱别名匹配即可。
 *
 * @param contributor - The contributor to match, with its name and optionally
 *   its email / 要匹配的贡献者，包含名称与可选的邮箱
 * @param infos - The predefined contributor info, defaults to an empty array /
 *   预定义的贡献者信息，默认为空数组
 * @returns The matching contributor info, or `null` when nothing matches /
 *   匹配到的贡献者信息，未匹配到时为 `null`
 */
export const getContributorInfo = (
  contributor: { name: string; email?: string },
  infos: ContributorInfo[] = [],
): ContributorInfo | null =>
  infos.find(
    ({ username, alias, email, emailAlias }) =>
      username === contributor.name ||
      toArray(alias).includes(contributor.name) ||
      (contributor.email &&
        (contributor.email === email ||
          toArray(emailAlias).includes(contributor.email))),
  ) ?? null
