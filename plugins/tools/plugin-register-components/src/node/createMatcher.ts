import picomatch from 'picomatch'

/**
 * `globby` uses `!*.md` as an negative-pattern, and `picomatch` needs special
 * handling for this specific case.
 *
 * `globby` 使用 `!*.md` 作为反模式，`picomatch` 需要根据这个特殊情况做特殊处理
 *
 * @param rawPatterns - The raw patterns to create a matcher / 用于创建匹配器的原始模式
 * @returns A matcher that accepts both POSIX and Windows separators / 同时接受
 *   POSIX 与 Windows 分隔符的匹配器
 */
export const createMatcher = (rawPatterns: string[]): picomatch.Matcher => {
  const patterns: string[] = []
  const ignored: string[] = []

  for (const pattern of rawPatterns) {
    if (pattern.startsWith('!')) ignored.push(pattern.slice(1))
    else patterns.push(pattern)
  }

  /*
   * `path.relative` returns `\` separators on Windows, while `picomatch` treats
   * them as literal characters by default, so `windows` is enabled to accept
   * both separators.
   */
  return picomatch(patterns, {
    ignore: ignored.length > 0 ? ignored : undefined,
    windows: true,
  })
}
