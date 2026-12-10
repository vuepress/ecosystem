const isAlpha = (char: string): boolean => {
  const code = char.charCodeAt(0)

  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122)
}

const isSchemeChar = (char: string): boolean =>
  isAlpha(char) ||
  (char >= '0' && char <= '9') ||
  char === '+' ||
  char === '-' ||
  char === '.'

const getAuthorityEnd = (path: string, start: number): number => {
  let index = start

  while (index < path.length && path.charAt(index) !== '/') index += 1

  return index
}

const getUrlPrefixLength = (path: string): number => {
  if (path.startsWith('//')) return getAuthorityEnd(path, 2)

  if (!isAlpha(path.charAt(0))) return 0

  let index = 1

  while (index < path.length && isSchemeChar(path.charAt(index))) index += 1

  return path.charAt(index) === ':' && path.startsWith('//', index + 1)
    ? getAuthorityEnd(path, index + 3)
    : 0
}

const getSuffixIndex = (path: string): number => {
  const questionIndex = path.indexOf('?')
  const hashIndex = path.indexOf('#')

  if (questionIndex === -1) return hashIndex
  if (hashIndex === -1) return questionIndex

  return Math.min(questionIndex, hashIndex)
}

const normalizePathname = (pathname: string): string => {
  const lowerCasedPathname = pathname.toLowerCase()

  if (lowerCasedPathname === 'readme.md') return 'index.html'

  if (lowerCasedPathname.endsWith('/readme.md'))
    return `${pathname.slice(0, -'/README.md'.length)}/index.html`

  if (lowerCasedPathname.endsWith('/'))
    return `${pathname.slice(0, -1)}/index.html`

  if (lowerCasedPathname.endsWith('.md'))
    return `${pathname.slice(0, -'.md'.length)}.html`

  if (lowerCasedPathname.endsWith('.html'))
    return `${pathname.slice(0, -'.html'.length)}.html`

  return `${pathname}.html`
}

/**
 * Normalize a path to its URL form
 *
 * The extension of a path is normalized to `.html`, and a trailing slash or
 * `README.md` becomes `/index.html`. The query and hash are kept as-is, and the
 * protocol and authority of absolute or protocol-relative URLs are left
 * untouched, so external links are not corrupted.
 *
 * 将路径规范化为 URL 形式
 *
 * 路径的扩展名会被规范化为 `.html`，末尾斜杠或 `README.md` 会转换为 `/index.html`。 query 与 hash
 * 会原样保留，绝对 URL 或协议相对 URL 的协议与域名部分也不会被修改，因此不会破坏外部链接。
 *
 * @example
 *   normalizePath('/foo/bar.md') // '/foo/bar.html'
 *   normalizePath('https://example.com/a?x=1#h') // 'https://example.com/a.html?x=1#h'
 *
 * @default false
 * @param path - The path to normalize / 要规范化的路径
 * @param removeHash - Whether to remove the hash from the path / 是否移除路径中的 hash
 * @returns The normalized path / 规范化后的路径
 */
export const normalizePath = (path: string, removeHash = false): string => {
  const suffixIndex = getSuffixIndex(path)
  const target = suffixIndex === -1 ? path : path.slice(0, suffixIndex)
  let suffix = suffixIndex === -1 ? '' : path.slice(suffixIndex)

  const suffixHashIndex = suffix.indexOf('#')

  if (removeHash && suffixHashIndex !== -1)
    suffix = suffix.slice(0, suffixHashIndex)

  // Keep the protocol and authority of absolute and protocol-relative URLs as-is
  const prefixLength = getUrlPrefixLength(target)
  const prefix = target.slice(0, prefixLength)
  const pathname = target.slice(prefixLength)

  // An URL without a path has nothing to normalize
  if (!pathname) return target + suffix

  return prefix + normalizePathname(pathname) + suffix
}
