// A tag, kept as a named capture group so that `split` keeps the markup around
// the text nodes. The message is sanitized HTML, so it only contains the tags
// allowed by `sanitizeHTML` (`a`, `em`, `strong` and `code`).
const RE_TAG = /(?<tag><[^>]*>)/u
const RE_ISSUE = /#(?<issue>\d+)/gu
const RE_ANCHOR_OPEN = /^<a(?:\s|>)/iu
const RE_ANCHOR_CLOSE = /^<\/a\s*>/iu

/**
 * Link the issue references of the text nodes of a rendered HTML string
 *
 * The markup is left untouched, so that an existing link is never broken by
 * wrapping a part of its url or of its text into another link.
 *
 * 为已渲染的 HTML 字符串的文本节点中的 issue 引用添加链接
 *
 * 不会改动标记，因此已有链接的地址与文字不会被另一个链接包裹。
 *
 * @param html - The rendered HTML / 已渲染的 HTML
 * @param resolveUrl - Resolve the url of an issue / 解析 issue 的访问地址
 * @returns The HTML with linked issue references / 添加链接后的 HTML
 */
export const linkIssues = (
  html: string,
  resolveUrl: (issue: string) => string,
): string => {
  let anchorDepth = 0

  return html
    .split(RE_TAG)
    .map((segment, index) => {
      // The captured tags are the odd segments, the text nodes are the even ones
      if (index % 2 === 1) {
        if (RE_ANCHOR_OPEN.test(segment)) anchorDepth += 1
        else if (RE_ANCHOR_CLOSE.test(segment))
          anchorDepth = Math.max(anchorDepth - 1, 0)

        return segment
      }

      // The text of a link is already linked
      if (anchorDepth > 0) return segment

      return segment.replaceAll(
        RE_ISSUE,
        (matched, issue: string) =>
          `<a href="${resolveUrl(issue)}" target="_blank" rel="noopener noreferrer">${matched}</a>`,
      )
    })
    .join('')
}
