const NOREPLY_SUFFIX = '@users.noreply.github.com'

/**
 * Get the username from a GitHub noreply email
 *
 * 从 GitHub noreply 邮箱中获取用户名
 *
 * @param email - The email / 邮箱
 * @returns The username, or `null` if the email is not a noreply email / 用户名，不是
 *   noreply 邮箱时返回 `null`
 */
export const getUserNameWithNoreplyEmail = (email: string): string | null => {
  if (!email.endsWith(NOREPLY_SUFFIX)) return null

  const localPart = email.slice(0, -NOREPLY_SUFFIX.length)
  const username = localPart.split('+').at(-1)

  // A numeric local part is an account id, not a username
  return username && !/^\d+$/u.test(username) ? username : null
}
