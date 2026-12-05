import type { Page } from 'vuepress'

/**
 * The pages that have already been warned about
 *
 * 已经警告过的页面
 */
const warnedPages = new Set<string>()

// A pager text is a plain label, so a value that starts with a path prefix
// (`/`, `./`, `../`) or ends with a page extension (`.md`, `.html`) is a link
// written as a string, which the theme renders as text instead of as a link.
const isLinkLike = (value: string): boolean =>
  /^(?:\/|\.\.?\/)/u.test(value) || /\.(?:md|html)$/iu.test(value)

/**
 * Warn about a `prev`/`next` frontmatter value that looks like a link
 *
 * The `prev` and `next` frontmatter accept a string as the text of the pager
 * link, while the link itself is the one of the adjacent page in the sidebar. A
 * user who wants to link another page must use the object form, otherwise the
 * string is rendered as text. The warning reports the page path, so the page
 * that must be fixed can be found from the output of the build.
 *
 * 对看起来像链接的 `prev`/`next` frontmatter 值给出警告
 *
 * `prev` 和 `next` frontmatter 的字符串写法是翻页链接的文本，而链接本身是侧边栏中相邻页面的链接。
 * 需要链接到其他页面时必须使用对象写法， 否则字符串会被渲染为文本。警告会输出页面路径，因此可以从构建输出中找到需要修改的页面。
 *
 * @param page - The page to check / 需要检查的页面
 */
export const warnPageLink = (page: Page): void => {
  for (const key of ['prev', 'next'] as const) {
    const value = (page.frontmatter as Record<string, unknown>)[key]

    if (typeof value !== 'string' || !isLinkLike(value)) continue

    const warningKey = `${key}:${page.path}`
    if (warnedPages.has(warningKey)) continue

    warnedPages.add(warningKey)
    // oxlint-disable-next-line no-console -- the warning is the purpose of this module
    console.warn(
      `[theme-default] The \`${key}\` frontmatter of page "${page.path}" is the link "${value}", but a string is used as the text of the pager link. Use \`${key}: { text: '...', link: '${value}' }\` instead.`,
    )
  }
}
