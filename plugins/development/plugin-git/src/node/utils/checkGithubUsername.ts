/**
 * Check if the username is a valid github username
 *
 * - Length <= 39
 * - Starts with a letter or digit
 * - Contains only letters, numbers, and hyphens
 * - Does not start or end with a hyphen
 * - Does not contain consecutive hyphens
 *
 * 检查用户名是否为合法的 GitHub 用户名
 *
 * - 长度不超过 39
 * - 以字母或数字开头
 * - 只包含字母、数字和连字符
 * - 不以连字符开头或结尾
 * - 不包含连续的连字符
 *
 * @param username - The username to check / 要检查的用户名
 * @returns Whether the username is a valid github username / 用户名是否为合法的 GitHub
 *   用户名
 */
export const checkGithubUsername = (username: string): boolean => {
  if (username.length > 39) return false
  if (username.startsWith('-') || username.endsWith('-')) return false

  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d]))*$/iu.test(username)
}
