const HASH_REGEXP = /#.*$/u
const SUFFIX_REGEXP = /[?#]/u
const ABSOLUTE_URL_REGEXP = /^(?:[a-z][a-z\d+.-]*:)?\/\/[^/?#]*/iu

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
  const suffixIndex = path.search(SUFFIX_REGEXP)
  const target = suffixIndex === -1 ? path : path.slice(0, suffixIndex)
  let suffix = suffixIndex === -1 ? '' : path.slice(suffixIndex)

  if (removeHash) suffix = suffix.replace(HASH_REGEXP, '')

  // Keep the protocol and authority of absolute and protocol-relative URLs as-is
  const prefix = ABSOLUTE_URL_REGEXP.exec(target)?.[0] ?? ''
  const pathname = target.slice(prefix.length)

  // An URL without a path has nothing to normalize
  if (!pathname) return target + suffix

  return (
    prefix +
    pathname
      .replace(/\/(?:README\.md)?$/iu, '/index.html')
      .replace(/(?:\.(?:md|html))?$/iu, '.html') +
    suffix
  )
}
